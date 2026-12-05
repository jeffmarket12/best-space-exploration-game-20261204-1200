import { CANVAS_WIDTH, CANVAS_HEIGHT, HOME_X, HOME_Y, OBJECTIVES, UPGRADE_DATA, SUN_DANGER_RADIUS, FLARE_INTERVAL, FLARE_WARNING } from './config.js';

export function render(ctx, world) {
  ctx.fillStyle = '#05050f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const camX = world.ship.x - CANVAS_WIDTH / 2;
  const camY = world.ship.y - CANVAS_HEIGHT / 2;

  ctx.save();
  ctx.translate(-camX, -camY);

  drawBackground(ctx, world, camX, camY);
  drawSun(ctx, world);
  drawAsteroids(ctx, world);
  drawMines(ctx, world);
  drawSites(ctx, world);
  drawPlanets(ctx, world);
  drawParticles(ctx, world);
  drawShip(ctx, world);

  ctx.restore();

  drawHUD(ctx, world);
  
  if (world.shotMode === 'start') drawOverlay(ctx, 'STARLIGHT SURVEY', 'v2 BUILD', '#7ee8fa', 'PRESS [ENTER] TO START / [R] TO RESTART');
  if (world.gameOver) drawOverlay(ctx, 'MISSION FAILED', 'Hull or Fuel Depleted', '#ff4757', 'PRESS [R] TO RESTART');
  if (world.missionComplete) drawOverlay(ctx, 'MISSION COMPLETE', `Final Credits: ${world.ship.credits}`, '#2ecc71', 'PRESS [R] TO RESTART');
}

function drawBackground(ctx, world, camX, camY) {
  const layers = [
    { count: 200, size: 1, speed: 0.1, color: '#444' },
    { count: 100, size: 1.5, speed: 0.3, color: '#888' },
    { count: 50, size: 2, speed: 0.6, color: '#fff' }
  ];

  layers.forEach(layer => {
    ctx.fillStyle = layer.color;
    for (let i = 0; i < layer.count; i++) {
      const x = ((Math.sin(i * 123.4) * 5000 + 2500 - camX * layer.speed) % 2000 + 2000) % 2000 - 500;
      const y = ((Math.cos(i * 456.7) * 5000 + 2500 - camY * layer.speed) % 2000 + 2000) % 2000 - 500;
      ctx.fillRect(x + camX, y + camY, layer.size, layer.size);
    }
  });

  const nebulae = [
    { x: HOME_X - 600, y: HOME_Y - 400, r: 400, c: 'rgba(155, 89, 182, 0.28)' },
    { x: HOME_X + 700, y: HOME_Y + 200, r: 500, c: 'rgba(52, 152, 219, 0.28)' },
    { x: HOME_X - 100, y: HOME_Y + 600, r: 450, c: 'rgba(231, 76, 60, 0.22)' }
  ];
  nebulae.forEach(n => {
    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    grad.addColorStop(0, n.c);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  });
}

function drawSun(ctx, world) {
  const x = HOME_X, y = HOME_Y;
  const grad = ctx.createRadialGradient(x, y, 20, x, y, 100);
  grad.addColorStop(0, '#fffbe6');
  grad.addColorStop(0.3, '#ffcc00');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, 100, 0, Math.PI*2); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 204, 0, 0.2)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + world.timer * 0.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110);
    ctx.lineTo(x + Math.cos(a) * 180, y + Math.sin(a) * 180);
    ctx.stroke();
  }

  if (world.flareTimer > FLARE_INTERVAL) {
    ctx.strokeStyle = 'rgba(255, 69, 0, 0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, SUN_DANGER_RADIUS, 0, Math.PI*2); ctx.stroke();
  }
}

function drawPlanets(ctx, world) {
  world.planets.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    const sunAngle = Math.atan2(p.y - HOME_Y, p.x - HOME_X);
    ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI*2);
    ctx.fillStyle = p.colour;
    ctx.fill();
    ctx.clip();
    drawPlanetSurface(ctx, p, world.timer);
    const grad = ctx.createRadialGradient(
      Math.cos(sunAngle) * -p.size * 0.5, Math.sin(sunAngle) * -p.size * 0.5, 0,
      0, 0, p.size * 1.2
    );
    grad.addColorStop(0, 'rgba(255,255,255,0.2)');
    grad.addColorStop(0.5, 'transparent');
    grad.addColorStop(1, 'rgba(0,0,0,0.7)');
    ctx.fillStyle = grad;
    ctx.fillRect(-p.size, -p.size, p.size*2, p.size*2);
    ctx.restore();

    const atmo = ctx.createRadialGradient(p.x, p.y, p.size, p.x, p.y, p.size * 1.2);
    atmo.addColorStop(0, p.colour + '66');
    atmo.addColorStop(1, 'transparent');
    ctx.fillStyle = atmo;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.2, 0, Math.PI*2); ctx.fill();

    if (p.type === 'ringed') {
      ctx.strokeStyle = 'rgba(236, 204, 104, 0.5)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 2.2, p.size * 0.6, sunAngle + Math.PI/4, 0, Math.PI*2);
      ctx.stroke();
    }

    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.name.toUpperCase(), p.x, p.y + p.size + 15);
    ctx.fillStyle = '#aaa';
    ctx.font = '10px monospace';
    ctx.fillText(`${p.type.toUpperCase()} | ${p.resource}`, p.x, p.y + p.size + 28);

    if (p.scanProgress > 0 && p.scanProgress < 1) {
      ctx.strokeStyle = '#7ee8fa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + 5, -Math.PI/2, -Math.PI/2 + p.scanProgress * Math.PI*2);
      ctx.stroke();
    }
    if (p.surveyed) {
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath(); ctx.arc(p.x + p.size - 5, p.y - p.size + 5, 4, 0, Math.PI*2); ctx.fill();
    }
  });
}

function drawPlanetSurface(ctx, p, time) {
  ctx.save();
  const rnd = mulberry32(p.id + 999);
  if (p.type === 'rocky' || p.type === 'ancient') {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for(let i=0; i<15; i++) {
      const x = (rnd() - 0.5) * p.size * 2;
      const y = (rnd() - 0.5) * p.size * 2;
      const r = rnd() * 6 + 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
    }
  } else if (p.type === 'ice') {
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    for(let i=0; i<10; i++) {
      ctx.beginPath();
      ctx.moveTo((rnd()-0.5)*p.size*2, (rnd()-0.5)*p.size*2);
      ctx.lineTo((rnd()-0.5)*p.size*2, (rnd()-0.5)*p.size*2);
      ctx.stroke();
    }
  } else if (p.type === 'ocean' || p.type === 'gas' || p.type === 'storm') {
    for(let i=0; i<5; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
      const h = rnd() * 10 + 5;
      const y = (rnd() - 0.5) * p.size * 2;
      ctx.fillRect(-p.size, y, p.size*2, h);
    }
    if (p.type === 'storm') {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      const sa = time * 2;
      ctx.beginPath(); ctx.ellipse(10, 5, 15, 8, sa, 0, Math.PI*2); ctx.fill();
    }
  } else if (p.type === 'lava') {
    ctx.fillStyle = '#ff9f43';
    for(let i=0; i<12; i++) {
      ctx.fillRect((rnd()-0.5)*p.size*2, (rnd()-0.5)*p.size*2, 4, 4);
    }
  } else if (p.type === 'desert') {
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    for(let i=0; i<10; i++) {
      const y = -p.size + (i/10) * p.size * 2;
      ctx.beginPath();
      ctx.moveTo(-p.size, y);
      for(let x=-p.size; x<p.size; x+=5) {
        ctx.lineTo(x, y + Math.sin(x*0.1 + time)*3);
      }
      ctx.stroke();
    }
  } else if (p.type === 'crystal') {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for(let i=0; i<8; i++) {
      ctx.beginPath();
      const x = (rnd()-0.5)*p.size*2;
      const y = (rnd()-0.5)*p.size*2;
      ctx.moveTo(x, y-5); ctx.lineTo(x+5, y); ctx.lineTo(x, y+5); ctx.lineTo(x-5, y);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawAsteroids(ctx, world) {
  ctx.fillStyle = '#57606f';
  world.asteroids.forEach(a => {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.beginPath();
    for(let i=0; i<6; i++) {
      const r = a.size * (0.8 + Math.sin(i * 123 + a.x) * 0.2);
      const ang = i * Math.PI / 3;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i===0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2f3542'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  });
}

function drawMines(ctx, world) {
  world.mines.forEach(m => {
    ctx.fillStyle = '#ff4757';
    ctx.beginPath(); ctx.arc(m.x, m.y, 8, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    for(let i=0; i<8; i++) {
      const a = i * Math.PI / 4 + world.timer * 3;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); 
      ctx.lineTo(m.x + Math.cos(a)*12, m.y + Math.sin(a)*12); ctx.stroke();
    }
  });
}

function drawSites(ctx, world) {
  const an = world.sites.anomaly;
  const grad = ctx.createRadialGradient(an.x, an.y, 0, an.x, an.y, 40 + Math.sin(world.timer*5)*10);
  grad.addColorStop(0, '#a29bfe');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(an.x, an.y, 50, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#6c5ce7'; ctx.lineWidth = 2;
  for(let i=0; i<3; i++) {
    ctx.beginPath(); ctx.arc(an.x, an.y, 20 + i*10 + Math.sin(world.timer*2)*5, 0, Math.PI*2); ctx.stroke();
  }

  const st = world.sites.station;
  ctx.strokeStyle = '#dfe6e9'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(st.x, st.y, 40, 0, Math.PI*2); ctx.stroke();
  ctx.fillStyle = '#636e72'; ctx.fillRect(st.x - 10, st.y - 50, 20, 100);
  ctx.fillRect(st.x - 50, st.y - 10, 100, 20);
  if (Math.floor(world.timer * 2) % 2 === 0) {
    ctx.fillStyle = '#fab1a0'; ctx.beginPath(); ctx.arc(st.x + 30, st.y, 4, 0, Math.PI*2); ctx.fill();
  }

  const bc = world.sites.beacon;
  ctx.fillStyle = '#fdcb6e';
  ctx.beginPath(); ctx.moveTo(bc.x, bc.y-15); ctx.lineTo(bc.x+12, bc.y+10); ctx.lineTo(bc.x-12, bc.y+10); ctx.closePath(); ctx.fill();
  if (Math.floor(world.timer * 4) % 2 === 0) {
    ctx.strokeStyle = '#d63031'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bc.x, bc.y, 30, 0, Math.PI*2); ctx.stroke();
  }
}

function drawShip(ctx, world) {
  ctx.save();
  ctx.translate(world.ship.x, world.ship.y);
  ctx.rotate(world.ship.angle);
  
  // Banking effect (revision: added subtle skew and highlight)
  const bank = world.ship.banking;
  ctx.transform(1, bank * 0.2, 0, 1, 0, 0);

  if (world.ship.thrusting) {
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.moveTo(-15, 0); ctx.lineTo(-30 - Math.random()*15, 0); ctx.lineTo(-15, 5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-15, 0); ctx.lineTo(-30 - Math.random()*15, 0); ctx.lineTo(-15, -5); ctx.fill();
  }

  ctx.fillStyle = '#f1f2f6';
  ctx.strokeStyle = '#2f3542';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-15, -12); ctx.lineTo(-10, 0); ctx.lineTo(-15, 12);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Subtle highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(15, -2); ctx.lineTo(-5, -8); ctx.stroke();

  ctx.fillStyle = '#7ee8fa';
  ctx.beginPath(); ctx.ellipse(5, 0, 8, 4, 0, 0, Math.PI*2); ctx.fill();

  ctx.restore();
}

function drawParticles(ctx, world) {
  world.particles.forEach(p => {
    ctx.fillStyle = `rgba(255, 165, 0, ${p.life})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
  });
}

function drawHUD(ctx, world) {
  ctx.fillStyle = 'rgba(15, 15, 30, 0.85)';
  ctx.strokeStyle = '#747d8c';
  ctx.lineWidth = 1;
  ctx.fillRect(10, 10, 260, 180);
  ctx.strokeRect(10, 10, 260, 180);
  
  ctx.fillStyle = '#7ee8fa';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('OBJECTIVES', 20, 30);
  
  OBJECTIVES.forEach((obj, i) => {
    const done = world.objectivesDone.includes(obj.id);
    ctx.fillStyle = done ? '#2ecc71' : '#aaa';
    ctx.font = '11px monospace';
    const check = done ? '[X]' : '[ ]';
    let text = `${check} ${obj.text}`;
    if (obj.id === 'survey5') text += ` (${Math.min(5, world.surveyCount)}/5)`;
    if (obj.id === 'mine_ore') text += ` (${Math.floor(world.ship.ore)}/150)`;
    if (obj.id === 'survey_all') text += ` (${world.surveyCount}/10)`;
    ctx.fillText(text, 20, 55 + i * 20);
  });

  ctx.fillStyle = 'rgba(15, 15, 30, 0.85)';
  ctx.strokeStyle = '#747d8c';
  ctx.lineWidth = 1;
  ctx.fillRect(CANVAS_WIDTH - 220, 10, 210, 150);
  ctx.strokeRect(CANVAS_WIDTH - 220, 10, 210, 150);
  ctx.fillStyle = '#f1c40f';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('RESOURCES', CANVAS_WIDTH - 210, 30);
  
  const res = [
    { n: 'ORE', v: Math.floor(world.ship.ore), c: '#e06d53' },
    { n: 'ICE', v: Math.floor(world.ship.ice), c: '#7ee8fa' },
    { n: 'DATA', v: Math.floor(world.ship.data), c: '#4cd137' },
    { n: 'RELICS', v: Math.floor(world.ship.relics), c: '#9b59b6' },
    { n: 'CRYSTAL', v: Math.floor(world.ship.crystal), c: '#dff9fb' }
  ];
  res.forEach((r, i) => {
    ctx.fillStyle = r.c;
    ctx.fillText(r.n, CANVAS_WIDTH - 210, 55 + i * 18);
    ctx.textAlign = 'right';
    ctx.fillText(r.v, CANVAS_WIDTH - 20, 55 + i * 18);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#fff';
  ctx.fillText('CREDITS:', CANVAS_WIDTH - 210, 150);
  ctx.textAlign = 'right';
  ctx.fillText(world.ship.credits, CANVAS_WIDTH - 20, 150);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(15, 15, 30, 0.85)';
  ctx.strokeStyle = '#747d8c';
  ctx.lineWidth = 1;
  ctx.fillRect(10, CANVAS_HEIGHT - 90, 300, 80);
  ctx.strokeRect(10, CANVAS_HEIGHT - 90, 300, 80);
  
  const drawBar = (y, label, val, max, col) => {
    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.fillText(label, 20, y + 10);
    ctx.fillStyle = '#222';
    ctx.fillRect(80, y, 200, 12);
    ctx.fillStyle = col;
    ctx.fillRect(80, y, Math.max(0, (val/max) * 200), 12);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.strokeRect(80, y, 200, 12);
  };
  drawBar(CANVAS_HEIGHT - 75, 'HULL', world.ship.hull, 100, '#ff4757');
  drawBar(CANVAS_HEIGHT - 55, 'FUEL', world.ship.fuel, UPGRADE_DATA.tank.values[world.upgrades.tank], '#f1c40f');
  
  ctx.fillStyle = '#fff';
  ctx.fillText(`SPEED: ${Math.floor(Math.sqrt(world.ship.vx**2 + world.ship.vy**2))}`, 20, CANVAS_HEIGHT - 20);

  const mmS = 150;
  ctx.fillStyle = 'rgba(0, 20, 0, 0.8)';
  ctx.fillRect(CANVAS_WIDTH - mmS - 10, CANVAS_HEIGHT - mmS - 10, mmS, mmS);
  ctx.strokeStyle = '#00ff0033';
  ctx.strokeRect(CANVAS_WIDTH - mmS - 10, CANVAS_HEIGHT - mmS - 10, mmS, mmS);
  
  const toMM = (x, y) => {
    return {
      nx: CANVAS_WIDTH - mmS/2 - 10 + (x - HOME_X) * 0.07,
      ny: CANVAS_HEIGHT - mmS/2 - 10 + (y - HOME_Y) * 0.07
    };
  };

  world.planets.forEach(p => {
    const {nx, ny} = toMM(p.x, p.y);
    ctx.fillStyle = p.surveyed ? p.colour : '#999';
    ctx.beginPath(); ctx.arc(nx, ny, 2, 0, Math.PI*2); ctx.fill();
  });
  const {nx: sx, ny: sy} = toMM(world.ship.x, world.ship.y);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI*2); ctx.fill();
  
  const {nx: hx, ny: hy} = toMM(HOME_X, HOME_Y);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(hx-3, hy-3, 6, 6);

  ctx.fillStyle = 'rgba(15, 15, 30, 0.7)';
  ctx.fillRect(CANVAS_WIDTH - 250, 170, 240, 200);
  ctx.strokeStyle = '#747d8c';
  ctx.strokeRect(CANVAS_WIDTH - 250, 170, 240, 200);
  ctx.fillStyle = '#aaa';
  ctx.font = '10px monospace';
  const logs = world.log.slice(-12);
  logs.forEach((l, i) => {
    const t = '> ' + l;
    ctx.fillText(t.length > 36 ? t.slice(0, 34) + '…' : t, CANVAS_WIDTH - 240, 190 + i * 15);
  });

  if (world.flareTimer > FLARE_INTERVAL - FLARE_WARNING && world.flareTimer < FLARE_INTERVAL) {
    ctx.fillStyle = '#ff4757';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!!! SOLAR FLARE WARNING !!!', CANVAS_WIDTH/2, 100);
    ctx.textAlign = 'left';
  }

  const nearHome = (world.ship.x - HOME_X)**2 + (world.ship.y - HOME_Y)**2 < 100*100;
  if (nearHome) {
    ctx.fillStyle = '#2ecc71';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DOCKED AT HOME - PRESS [B] FOR UPGRADES', CANVAS_WIDTH/2, CANVAS_HEIGHT - 120);
    ctx.textAlign = 'left';
    
    if (world.showUpgrades) {
      drawUpgradePanel(ctx, world);
    }
  }
}

function drawUpgradePanel(ctx, world) {
  ctx.fillStyle = 'rgba(15, 15, 30, 0.95)';
  ctx.fillRect(CANVAS_WIDTH/2 - 200, CANVAS_HEIGHT/2 - 150, 400, 300);
  ctx.strokeStyle = '#7ee8fa'; ctx.lineWidth = 2;
  ctx.strokeRect(CANVAS_WIDTH/2 - 200, CANVAS_HEIGHT/2 - 150, 400, 300);
  
  ctx.fillStyle = '#7ee8fa';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('UPGRADE SYSTEMS', CANVAS_WIDTH/2, CANVAS_HEIGHT/2 - 120);
  
  const keys = ['engine', 'scanner', 'shield', 'tank'];
  keys.forEach((k, i) => {
    const level = world.upgrades[k];
    const data = UPGRADE_DATA[k];
    const cost = level < 3 ? data.costs[level] : 'MAX';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '14px monospace';
    ctx.fillText(`${data.label} (LVL ${level})`, CANVAS_WIDTH/2 - 180, CANVAS_HEIGHT/2 - 70 + i * 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = level < 3 && world.ship.credits >= cost ? '#f1c40f' : '#ff4757';
    ctx.fillText(cost === 'MAX' ? 'MAX' : `${cost} CR`, CANVAS_WIDTH/2 + 180, CANVAS_HEIGHT/2 - 70 + i * 40);
  });
  
  ctx.textAlign = 'center';
  ctx.fillStyle = '#aaa';
  ctx.font = '12px monospace';
  ctx.fillText('Press [1] Engine, [2] Scanner, [3] Shield, [4] Tank', CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 110);
  ctx.fillText('Press [B] to close', CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 130);
  ctx.textAlign = 'left';
}

function drawOverlay(ctx, title, sub, color, hint) {
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = color;
  ctx.font = 'bold 60px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 - 20);
  ctx.fillStyle = '#fff';
  ctx.font = '24px monospace';
  ctx.fillText(sub, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 40);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#aaa';
  ctx.fillText(hint, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 100);
  ctx.textAlign = 'left';
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let z = Math.imul(t ^ (t >>> 15), t | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}
