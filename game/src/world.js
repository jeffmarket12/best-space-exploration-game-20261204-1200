import { mulberry32, randomRange, randomInt, randomChoice } from './random.js';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, HOME_X, HOME_Y, 
  PLANET_DATA, SHIP_CONSTANTS, UPGRADE_DATA, 
  FLARE_INTERVAL, FLARE_WARNING, FLARE_DURATION, SUN_DANGER_RADIUS,
  OBJECTIVES 
} from './config.js';
import { applyShotMode } from './shots.js';

export class World {
  constructor(seed, shotMode = null) {
    this.seed = seed;
    this.shotMode = shotMode;
    this.rnd = mulberry32(seed);

    this.ship = {
      x: HOME_X,
      y: HOME_Y,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      hull: SHIP_CONSTANTS.hullMax,
      fuel: SHIP_CONSTANTS.fuelMax,
      ore: 0,
      ice: 0,
      data: 0,
      relics: 0,
      crystal: 0,
      credits: 0,
      thrusting: false,
      banking: 0
    };

    this.upgrades = { engine: 0, scanner: 0, shield: 0, tank: 0 };
    this.planets = PLANET_DATA.map((p, i) => {
      const angle = (this.rnd() * Math.PI * 2);
      return {
        ...p,
        id: i,
        angle,
        x: HOME_X + Math.cos(angle) * p.orbitRadius,
        y: HOME_Y + Math.sin(angle) * p.orbitRadius,
        surveyed: false,
        scanProgress: 0
      };
    });

    this.asteroids = [];
    for (let i = 0; i < 40; i++) {
      const angle = this.rnd() * Math.PI * 2;
      const dist = randomRange(this.rnd, 400, 440);
      this.asteroids.push({
        x: HOME_X + Math.cos(angle) * dist,
        y: HOME_Y + Math.sin(angle) * dist,
        size: randomRange(this.rnd, 5, 12),
        rot: this.rnd() * Math.PI * 2,
        rotV: (this.rnd() - 0.5) * 2
      });
    }

    this.mines = [];
    for (let i = 0; i < 12; i++) {
      const angle = this.rnd() * Math.PI * 2;
      const dist = randomRange(this.rnd, 200, 800);
      this.mines.push({
        x: HOME_X + Math.cos(angle) * dist,
        y: HOME_Y + Math.sin(angle) * dist,
        vx: (this.rnd() - 0.5) * 20,
        vy: (this.rnd() - 0.5) * 20
      });
    }

    this.sites = {
      anomaly: { x: HOME_X - 500, y: HOME_Y - 300, type: 'anomaly', surveyed: false, progress: 0 },
      station: { x: HOME_X + 450, y: HOME_Y + 400, type: 'station', delivered: false },
      beacon: { x: HOME_X + 600, y: HOME_Y - 450, type: 'beacon', rescued: false, progress: 0 }
    };

    this.particles = [];
    this.log = ["Mission start. Awaiting orders."];
    this.timer = 0;
    this.flareTimer = 0;
    this.objectivesDone = [];
    this.gameOver = false;
    this.missionComplete = false;
    this.surveyCount = 0;
    this.showUpgrades = false;

    if (shotMode) {
      applyShotMode(this, shotMode);
    }
  }

  update(input, dt) {
    if (this.gameOver || (this.missionComplete && this.shotMode !== 'end')) return;
    if (this.shotMode === 'start' || this.shotMode === 'end') return;

    this.timer += dt;
    this.flareTimer += dt;
    if (this.flareTimer > FLARE_INTERVAL + FLARE_DURATION) {
      this.flareTimer = 0;
    }

    // Physics
    const thrust = UPGRADE_DATA.engine.values[this.upgrades.engine];
    if (input.thrust && this.ship.fuel > 0) {
      this.ship.vx += Math.cos(this.ship.angle) * thrust * dt;
      this.ship.vy += Math.sin(this.ship.angle) * thrust * dt;
      this.ship.fuel -= 4 * dt;
      this.ship.thrusting = true;
      this.spawnParticle(this.ship.x, this.ship.y, this.ship.angle + Math.PI, 2);
    } else {
      this.ship.thrusting = false;
    }

    if (input.left) this.ship.angle -= SHIP_CONSTANTS.rotationSpeed * dt;
    if (input.right) this.ship.angle += SHIP_CONSTANTS.rotationSpeed * dt;
    this.ship.banking = input.left ? -0.3 : (input.right ? 0.3 : 0);

    this.ship.x += this.ship.vx * dt;
    this.ship.y += this.ship.vy * dt;
    this.ship.vx *= SHIP_CONSTANTS.friction;
    this.ship.vy *= SHIP_CONSTANTS.friction;

    // Gravity wells
    this.planets.forEach(p => {
      if (p.type === 'gas' || p.type === 'storm') {
        const dx = p.x - this.ship.x;
        const dy = p.y - this.ship.y;
        const d2 = dx*dx + dy*dy;
        if (d2 < 40000) {
          const force = 8000 / d2;
          this.ship.vx += dx * force * dt;
          this.ship.vy += dy * force * dt;
        }
      }
      p.angle += p.speed * 60 * dt;
      p.x = HOME_X + Math.cos(p.angle) * p.orbitRadius;
      p.y = HOME_Y + Math.sin(p.angle) * p.orbitRadius;
    });

    // Flare damage
    if (this.flareTimer > FLARE_INTERVAL) {
      const dx = this.ship.x - HOME_X;
      const dy = this.ship.y - HOME_Y;
      if (dx*dx + dy*dy < SUN_DANGER_RADIUS * SUN_DANGER_RADIUS) {
        this.damageShip(25 * dt);
      }
    }

    // Mines
    this.mines.forEach(m => {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < HOME_X - 1500 || m.x > HOME_X + 1500) m.vx *= -1;
      if (m.y < HOME_Y - 1500 || m.y > HOME_Y + 1500) m.vy *= -1;
      const dx = m.x - this.ship.x;
      const dy = m.y - this.ship.y;
      if (dx*dx + dy*dy < 400) {
        this.damageShip(15);
        this.ship.vx = -dx * 10;
        this.ship.vy = -dy * 10;
      }
    });

    // Asteroids
    this.asteroids.forEach(a => {
      a.rot += a.rotV * dt;
      const dx = a.x - this.ship.x;
      const dy = a.y - this.ship.y;
      if (dx*dx + dy*dy < (a.size + 10) * (a.size + 10)) {
        this.damageShip(10 * dt);
      }
    });

    // Interaction
    if (input.interact) {
      this.planets.forEach(p => {
        const dx = p.x - this.ship.x;
        const dy = p.y - this.ship.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const scanRange = UPGRADE_DATA.scanner.values[this.upgrades.scanner];
        if (dist < scanRange) {
          p.scanProgress += dt / 2.5;
          if (p.scanProgress >= 1 && !p.surveyed) {
            p.surveyed = true;
            this.surveyCount++;
            this.addResource(p.resource, p.amount);
            this.log.push(`Surveyed ${p.name}: found ${p.amount} ${p.resource}.`);
          }
        }
      });

      const near = (obj, r) => {
        const dx = obj.x - this.ship.x;
        const dy = obj.y - this.ship.y;
        return dx*dx + dy*dy < r*r;
      };

      if (near(this.sites.anomaly, 100)) {
        this.sites.anomaly.progress += dt / 4;
        if (this.sites.anomaly.progress >= 1 && !this.sites.anomaly.surveyed) {
          this.sites.anomaly.surveyed = true;
          this.ship.data += 150;
          this.log.push("Anomaly data extracted. Strange readings.");
        }
      }
      if (near(this.sites.beacon, 80)) {
        this.sites.beacon.progress += dt / 3;
        if (this.sites.beacon.progress >= 1 && !this.sites.beacon.rescued) {
          this.sites.beacon.rescued = true;
          this.ship.credits += 200;
          this.log.push("Survivors rescued. Bounty received.");
        }
      }
      if (near(this.sites.station, 80) && this.objectivesDone.includes("mine_ore")) {
        this.sites.station.delivered = true;
      }
      
      const ferrum = this.planets.find(p => p.name === "Ferrum-9");
      if (near(ferrum, 100) && this.objectivesDone.includes("rescue")) {
        if (this.ship.ore < 150) {
          this.ship.ore += 50 * dt;
          if (this.ship.ore > 150) this.ship.ore = 150;
        }
      }
    }

    const nearHome = (this.ship.x - HOME_X)**2 + (this.ship.y - HOME_Y)**2 < 100*100;
    if (nearHome) {
      this.ship.fuel = UPGRADE_DATA.tank.values[this.upgrades.tank];
      this.ship.hull = SHIP_CONSTANTS.hullMax;
      if (this.ship.ore > 0 || this.ship.ice > 0 || this.ship.data > 0 || this.ship.relics > 0 || this.ship.crystal > 0) {
        let gain = Math.floor(this.ship.ore * 1 + this.ship.ice * 1.5 + this.ship.data * 2 + this.ship.relics * 4 + this.ship.crystal * 5);
        if (gain > 0) {
          this.ship.credits += gain;
          this.log.push(`Sold resources for ${gain} credits.`);
          this.ship.ore = 0; this.ship.ice = 0; this.ship.data = 0; this.ship.relics = 0; this.ship.crystal = 0;
        }
      }
    } else {
      this.showUpgrades = false;
    }

    const has = id => this.objectivesDone.includes(id);
    const complete = id => { if(!has(id)) { this.objectivesDone.push(id); this.log.push(`Objective complete: ${id.toUpperCase()}`); } };

    if (this.surveyCount >= 5) complete("survey5");
    if (has("survey5") && this.sites.anomaly.surveyed) complete("anomaly");
    if (has("anomaly") && this.sites.beacon.rescued) complete("rescue");
    if (has("rescue") && this.ship.ore >= 150) complete("mine_ore");
    if (has("mine_ore") && this.sites.station.delivered) complete("deliver");
    if (has("deliver") && this.surveyCount >= 10) complete("survey_all");
    if (has("survey_all") && nearHome) {
      complete("return");
      this.missionComplete = true;
    }

    this.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    this.particles = this.particles.filter(p => p.life > 0);

    if (this.ship.hull <= 0 || this.ship.fuel <= 0) {
      if (!nearHome) this.gameOver = true;
    }
  }

  damageShip(amt) {
    const red = UPGRADE_DATA.shield.values[this.upgrades.shield];
    this.ship.hull -= amt * (1 - red);
  }

  addResource(type, amt) {
    if (type === 'Ore') this.ship.ore += amt;
    else if (type === 'Ice') this.ship.ice += amt;
    else if (type === 'Data') this.ship.data += amt;
    else if (type === 'Relics') this.ship.relics += amt;
    else if (type === 'Crystal') this.ship.crystal += amt;
  }

  tryUpgrade(type) {
    const level = this.upgrades[type];
    if (level < 3) {
      const cost = UPGRADE_DATA[type].costs[level];
      if (this.ship.credits >= cost) {
        this.ship.credits -= cost;
        this.upgrades[type]++;
        this.log.push(`Upgraded ${UPGRADE_DATA[type].label} to Level ${this.upgrades[type]}.`);
        if (type === 'tank') this.ship.fuel = UPGRADE_DATA.tank.values[this.upgrades.tank];
      }
    }
  }

  spawnParticle(x, y, angle, speed) {
    this.particles.push({
      x, y,
      vx: Math.cos(angle) * speed * 50 + (this.rnd() - 0.5) * 20,
      vy: Math.sin(angle) * speed * 50 + (this.rnd() - 0.5) * 20,
      life: 0.5 + this.rnd() * 0.5,
      size: 2 + this.rnd() * 3
    });
  }
}
