import { CANVAS_WIDTH, CANVAS_HEIGHT, HOME_X, HOME_Y } from './config.js';

export function render(ctx, world) {
  ctx.fillStyle = '#05050f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  world.stars.forEach(s => {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + s.brightness * 0.7})`;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  });

  const grad = ctx.createRadialGradient(HOME_X, HOME_Y, 20, HOME_X, HOME_Y, 300);
  grad.addColorStop(0, 'rgba(80, 100, 255, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  world.asteroids.forEach(ast => {
    ctx.save();
    ctx.translate(ast.x, ast.y);
    ctx.strokeStyle = '#636e72';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#2d3436';
    ctx.beginPath();
    ctx.arc(0, 0, ast.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  world.planets.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, p.orbitRadius, -p.angle, -p.angle, false); // placeholder circle
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.type === 'ringed') {
      ctx.strokeStyle = 'rgba(236, 204, 104, 0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.7, 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(-p.size * 0.3, -p.size * 0.3, p.size * 0.6, 0, Math.PI * 2);
    ctx.fill();

    if (p.surveyed) {
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.size + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.scanProgress > 0) {
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.size + 6, -Math.PI / 2, -Math.PI / 2 + p.scanProgress * Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.name, 0, p.size + 18);
    ctx.fillStyle = '#a4b0be';
    ctx.font = '10px sans-serif';
    ctx.fillText(p.surveyed ? 'SURVEYED' : `${p.resource}`, 0, p.size + 30);

    ctx.restore();
  });

  ctx.save();
  ctx.translate(HOME_X, HOME_Y);
  ctx.fillStyle = '#3498db';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOME', 0, 38);
  ctx.restore();

  world.particles.forEach(pt => {
    ctx.fillStyle = pt.colour;
    ctx.globalAlpha = pt.life;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  });

  const s = world.ship;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);

  if (s.isThrusting) {
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-24, 0);
    ctx.lineTo(-14, 6);
    ctx.fill();
  }

  ctx.fillStyle = '#f1f2f6';
  ctx.strokeStyle = '#3742fa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  renderHUD(ctx, world);

  if (world.shotMode === 'start') {
    ctx.fillStyle = 'rgba(5, 5, 15, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STARLIGHT SURVEY', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);
    ctx.fillStyle = '#7ee8fa';
    ctx.font = '20px sans-serif';
    ctx.fillText('Explore the cosmos, scan planets, and return home with discoveries.', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
    ctx.fillStyle = '#f1c40f';
    ctx.font = '18px sans-serif';
    ctx.fillText('Press [ ENTER ] to Launch Mission', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
  }

  if (world.missionComplete) {
    ctx.fillStyle = 'rgba(5, 5, 15, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#2ecc71';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION COMPLETE!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Total Resources Collected: ${world.cargo} Credits`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
    ctx.fillStyle = '#a4b0be';
    ctx.font = '16px sans-serif';
    ctx.fillText('Press [ R ] to restart mission', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
  }

  if (world.gameOver) {
    ctx.fillStyle = 'rgba(15, 5, 5, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ff4757';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION FAILED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Press [ R ] to try again', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
  }
}

function renderHUD(ctx, world) {
  ctx.fillStyle = 'rgba(15, 15, 30, 0.8)';
  ctx.fillRect(15, 15, 300, 110);
  ctx.strokeStyle = '#3742fa';
  ctx.lineWidth = 1;
  ctx.strokeRect(15, 15, 300, 110);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`RESOURCES / CARGO: ${world.cargo}`, 30, 42);
  ctx.fillText(`SURVEYED: ${world.surveyedCount} / ${world.planets.length}`, 30, 68);

  ctx.fillStyle = '#a4b0be';
  ctx.font = '12px sans-serif';
  ctx.fillText('FUEL:', 30, 92);
  ctx.fillStyle = '#2ed573';
  ctx.fillRect(75, 82, Math.max(0, (world.ship.fuel / 100) * 210), 12);
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(75, 82, 210, 12);

  ctx.fillStyle = 'rgba(15, 15, 30, 0.8)';
  ctx.fillRect(CANVAS_WIDTH - 315, 15, 300, 160);
  ctx.strokeStyle = '#3742fa';
  ctx.strokeRect(CANVAS_WIDTH - 315, 15, 300, 160);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DISCOVERY LOG', CANVAS_WIDTH - 300, 38);

  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#dcdde1';
  const recentLog = world.log.slice(-6);
  recentLog.forEach((entry, idx) => {
    ctx.fillText(`- ${entry}`, CANVAS_WIDTH - 300, 60 + idx * 18);
  });
}