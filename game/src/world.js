import { mulberry32, randomRange } from './random.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, HOME_X, HOME_Y, PLANET_DATA, SHIP_CONSTANTS } from './config.js';

export class World {
  constructor(seed = 1, shotMode = null) {
    this.seed = seed;
    this.rnd = mulberry32(seed);
    this.shotMode = shotMode;

    this.ship = {
      x: HOME_X,
      y: HOME_Y,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      fuel: SHIP_CONSTANTS.fuelMax,
      hull: SHIP_CONSTANTS.hullMax,
      isThrusting: false
    };

    this.cargo = 0;
    this.surveyedCount = 0;
    this.missionComplete = false;
    this.gameOver = false;
    this.log = ["Launched from Home Station."];
    this.particles = [];
    this.time = 0;

    this.planets = PLANET_DATA.map((p, index) => ({
      ...p,
      id: index,
      angle: this.rnd() * Math.PI * 2,
      surveyed: false,
      scanProgress: 0
    }));

    // Positions exist from construction, so every mode (including 'end',
    // whose update() early-returns on missionComplete) renders planets.
    this.planets.forEach(p => {
      p.x = HOME_X + Math.cos(p.angle) * p.orbitRadius;
      p.y = HOME_Y + Math.sin(p.angle) * p.orbitRadius;
    });

    this.asteroids = [];
    for (let i = 0; i < 22; i++) {
      const dist = randomRange(this.rnd, 120, 680);
      const ang = this.rnd() * Math.PI * 2;
      this.asteroids.push({
        x: HOME_X + Math.cos(ang) * dist,
        y: HOME_Y + Math.sin(ang) * dist,
        vx: randomRange(this.rnd, -15, 15),
        vy: randomRange(this.rnd, -15, 15),
        radius: randomRange(this.rnd, 8, 22)
      });
    }

    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: this.rnd() * CANVAS_WIDTH,
        y: this.rnd() * CANVAS_HEIGHT,
        size: this.rnd() * 1.8 + 0.5,
        brightness: this.rnd()
      });
    }

    if (shotMode === 'start') {
      this.ship.x = HOME_X;
      this.ship.y = HOME_Y;
    } else if (shotMode === 'play') {
      this.planets[0].surveyed = true;
      this.planets[1].surveyed = true;
      this.surveyedCount = 2;
      this.cargo = 270;
      this.log.push("Found Ferrum-9: 120 Ore");
      this.log.push("Found Glaciem: 150 Ice");
      this.ship.x = HOME_X + 220;
      this.ship.y = HOME_Y - 120;
      this.ship.vx = 40;
      this.ship.vy = -20;
    } else if (shotMode === 'discover') {
      this.planets[0].surveyed = true;
      this.planets[1].surveyed = true;
      this.surveyedCount = 2;
      this.cargo = 270;
      this.log.push("Found Ferrum-9: 120 Ore");
      this.log.push("Found Glaciem: 150 Ice");
      const target = this.planets[2];
      const px = HOME_X + Math.cos(target.angle) * target.orbitRadius;
      const py = HOME_Y + Math.sin(target.angle) * target.orbitRadius;
      this.ship.x = px + 40;
      this.ship.y = py + 30;
      target.scanProgress = 0.6;
    } else if (shotMode === 'end') {
      this.planets.forEach(p => {
        p.surveyed = true;
        p.scanProgress = 1.0;
      });
      this.surveyedCount = this.planets.length;
      this.cargo = 1600;
      this.log.push("All planets surveyed! Returned to home.");
      this.missionComplete = true;
      this.ship.x = HOME_X;
      this.ship.y = HOME_Y;
      this.ship.vx = 0;
      this.ship.vy = 0;
    }
  }

  update(input, dt) {
    if (this.gameOver || this.missionComplete) return;

    this.time += dt;

    this.planets.forEach(p => {
      p.angle += p.speed * dt * 60;
      p.x = HOME_X + Math.cos(p.angle) * p.orbitRadius;
      p.y = HOME_Y + Math.sin(p.angle) * p.orbitRadius;
    });

    this.asteroids.forEach(ast => {
      ast.x += ast.vx * dt;
      ast.y += ast.vy * dt;
      if (ast.x < 0) ast.x = CANVAS_WIDTH;
      if (ast.x > CANVAS_WIDTH) ast.x = 0;
      if (ast.y < 0) ast.y = CANVAS_HEIGHT;
      if (ast.y > CANVAS_HEIGHT) ast.y = 0;

      const dx = this.ship.x - ast.x;
      const dy = this.ship.y - ast.y;
      const dist = Math.hypot(dx, dy);
      if (dist < ast.radius + 14) {
        this.ship.hull -= 15 * dt;
        if (dist > 0.001) {
          this.ship.vx += (dx / dist) * 80;
          this.ship.vy += (dy / dist) * 80;
        }
        if (this.ship.hull <= 0) {
          this.ship.hull = 0;
          this.gameOver = true;
          this.log.push("Hull failure! Ship destroyed.");
        }
      }
    });

    if (input.left) {
      this.ship.angle -= SHIP_CONSTANTS.rotationSpeed * dt;
    }
    if (input.right) {
      this.ship.angle += SHIP_CONSTANTS.rotationSpeed * dt;
    }

    this.ship.isThrusting = false;
    if (input.thrust && this.ship.fuel > 0) {
      this.ship.isThrusting = true;
      this.ship.vx += Math.cos(this.ship.angle) * SHIP_CONSTANTS.thrustPower * dt;
      this.ship.vy += Math.sin(this.ship.angle) * SHIP_CONSTANTS.thrustPower * dt;
      this.ship.fuel -= SHIP_CONSTANTS.fuelBurnRate * dt;
      if (this.ship.fuel <= 0) {
        this.ship.fuel = 0;
      }
    }

    this.ship.vx *= Math.pow(SHIP_CONSTANTS.friction, dt * 60);
    this.ship.vy *= Math.pow(SHIP_CONSTANTS.friction, dt * 60);

    this.ship.x += this.ship.vx * dt;
    this.ship.y += this.ship.vy * dt;

    if (!Number.isFinite(this.ship.x) || !Number.isFinite(this.ship.y)) {
      this.ship.x = HOME_X;
      this.ship.y = HOME_Y;
      this.ship.vx = 0;
      this.ship.vy = 0;
    }

    const distHome = Math.hypot(this.ship.x - HOME_X, this.ship.y - HOME_Y);
    if (distHome < 50) {
      this.ship.fuel = Math.min(SHIP_CONSTANTS.fuelMax, this.ship.fuel + 40 * dt);
      this.ship.hull = Math.min(SHIP_CONSTANTS.hullMax, this.ship.hull + 20 * dt);
      if (this.surveyedCount === this.planets.length && !this.missionComplete) {
        this.missionComplete = true;
        this.log.push("Mission Complete! All surveyed and returned home.");
      }
    }

    let scanningAny = false;
    this.planets.forEach(p => {
      const pdist = Math.hypot(this.ship.x - p.x, this.ship.y - p.y);
      if (!p.surveyed && pdist < SHIP_CONSTANTS.scanRadius) {
        scanningAny = true;
        p.scanProgress += dt / SHIP_CONSTANTS.scanTime;
        if (p.scanProgress >= 1) {
          p.surveyed = true;
          p.scanProgress = 1;
          this.surveyedCount++;
          this.cargo += p.resourceAmount;
          this.log.push(`Found ${p.name}: ${p.resourceAmount} ${p.resource}`);
          for (let i = 0; i < 15; i++) {
            const ang = this.rnd() * Math.PI * 2;
            const spd = randomRange(this.rnd, 20, 80);
            this.particles.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1.0,
              colour: p.colour
            });
          }
        }
      } else if (!p.surveyed && pdist >= SHIP_CONSTANTS.scanRadius + 20) {
        if (p.scanProgress > 0 && p.scanProgress < 1) {
          p.scanProgress = Math.max(0, p.scanProgress - dt * 0.5);
        }
      }
    });

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt * 1.5;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    if (this.ship.fuel <= 0 && distHome > 150 && !this.missionComplete) {
      this.gameOver = true;
      this.log.push("Fuel exhausted far from home. Mission failed.");
    }
  }
}
