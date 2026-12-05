import { HOME_X, HOME_Y, FLARE_INTERVAL, OBJECTIVES } from './config.js';

export function applyShotMode(world, shotMode) {
  if (shotMode === 'play') {
    world.ship.x = 800; 
    world.ship.y = 200;
    world.ship.fuel = 75;
    world.flareTimer = FLARE_INTERVAL - 3;
    world.objectivesDone = ["survey5"];
    world.surveyCount = 5;
    for(let i=0; i<5; i++) world.planets[i].surveyed = true;
    world.log.push("Mid-mission update: 5 planets surveyed.");
  } else if (shotMode === 'discover') {
    world.ship.x = world.sites.anomaly.x + 60;
    world.ship.y = world.sites.anomaly.y + 60;
    world.sites.anomaly.progress = 0.5;
    world.log.push("Approaching anomaly. Violet rift pulsing.");
  } else if (shotMode === 'end') {
    world.objectivesDone = OBJECTIVES.map(o => o.id);
    world.missionComplete = true;
    world.ship.x = HOME_X; 
    world.ship.y = HOME_Y;
    world.planets.forEach(p => p.surveyed = true);
    world.surveyCount = 10;
    world.ship.credits = 1250;
    world.log.push("Mission complete. Return to base success.");
  }
}
