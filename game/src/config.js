export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const HOME_X = 640;
export const HOME_Y = 360;

export const PLANET_DATA = [
  { name: "Ferrum-9", type: "rocky", colour: "#e06d53", orbitRadius: 180, size: 28, resource: "Ore", resourceAmount: 120, speed: 0.0004 },
  { name: "Glaciem", type: "ice", colour: "#7ee8fa", orbitRadius: 260, size: 34, resource: "Ice", resourceAmount: 150, speed: 0.0003 },
  { name: "Verdant Prime", type: "ocean", colour: "#4cd137", orbitRadius: 340, size: 40, resource: "Data", resourceAmount: 200, speed: 0.00025 },
  { name: "Cinder", type: "volcanic", colour: "#ff4757", orbitRadius: 420, size: 32, resource: "Ore", resourceAmount: 180, speed: 0.0002 },
  { name: "Aurelia", type: "ringed", colour: "#eccc68", orbitRadius: 500, size: 46, resource: "Relics", resourceAmount: 300, speed: 0.00017 },
  { name: "Nimbus", type: "gas", colour: "#a4b0be", orbitRadius: 580, size: 52, resource: "Data", resourceAmount: 250, speed: 0.00014 },
  { name: "Relic-7", type: "ancient", colour: "#9b59b6", orbitRadius: 650, size: 30, resource: "Relics", resourceAmount: 400, speed: 0.00012 }
];

export const SHIP_CONSTANTS = {
  rotationSpeed: 3.2,
  thrustPower: 450,
  friction: 0.985,
  fuelMax: 100,
  fuelBurnRate: 15,
  hullMax: 100,
  scanRadius: 90,
  scanTime: 2.5
};
