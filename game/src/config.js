export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const HOME_X = 640;
export const HOME_Y = 360;

export const PLANET_DATA = [
  { name: "Ferrum-9", type: "rocky", colour: "#e06d53", orbitRadius: 180, size: 24, resource: "Ore", amount: 150, speed: 0.0006 },
  { name: "Glaciem", type: "ice", colour: "#7ee8fa", orbitRadius: 240, size: 28, resource: "Ice", amount: 100, speed: 0.0005 },
  { name: "Verdant Prime", type: "ocean", colour: "#4cd137", orbitRadius: 310, size: 32, resource: "Data", amount: 80, speed: 0.0004 },
  { name: "Cinder", type: "lava", colour: "#ff4757", orbitRadius: 380, size: 26, resource: "Ore", amount: 120, speed: 0.00035 },
  { name: "Aurelia", type: "ringed", colour: "#eccc68", orbitRadius: 460, size: 36, resource: "Relics", amount: 50, speed: 0.0003 },
  { name: "Nimbus", type: "gas", colour: "#a4b0be", orbitRadius: 540, size: 48, resource: "Data", amount: 90, speed: 0.00025 },
  { name: "Relic-7", type: "ancient", colour: "#9b59b6", orbitRadius: 620, size: 22, resource: "Relics", amount: 110, speed: 0.00022 },
  { name: "Dune-4", type: "desert", colour: "#f1c40f", orbitRadius: 700, size: 25, resource: "Ore", amount: 130, speed: 0.0002 },
  { name: "Crystalis", type: "crystal", colour: "#dff9fb", orbitRadius: 780, size: 20, resource: "Crystal", amount: 70, speed: 0.00018 },
  { name: "Tempest", type: "storm", colour: "#57606f", orbitRadius: 860, size: 50, resource: "Data", amount: 100, speed: 0.00015 }
];

export const SHIP_CONSTANTS = {
  rotationSpeed: 3.5,
  thrustPower: 500,
  friction: 0.985,
  hullMax: 100,
  fuelMax: 100,
  scanRadius: 100,
  interactRadius: 60
};

export const UPGRADE_DATA = {
  engine: { label: "Engine", costs: [100, 250, 600], values: [500, 650, 850, 1100] },
  scanner: { label: "Scanner", costs: [120, 300, 700], values: [100, 150, 220, 300] },
  shield: { label: "Shield", costs: [150, 400, 900], values: [0, 0.2, 0.45, 0.75] }, // Damage reduction
  tank: { label: "Tank", costs: [100, 250, 600], values: [100, 150, 220, 320] }
};

export const FLARE_INTERVAL = 50; // seconds
export const FLARE_WARNING = 5; // seconds
export const FLARE_DURATION = 8; // seconds
export const SUN_DANGER_RADIUS = 250;

export const OBJECTIVES = [
  { id: "survey5", text: "Survey any 5 planets", count: 5 },
  { id: "anomaly", text: "Investigate the anomaly" },
  { id: "rescue", text: "Answer the rescue beacon" },
  { id: "mine_ore", text: "Mine 150 Ore at Ferrum-9", count: 150 },
  { id: "deliver", text: "Deliver cargo to derelict station" },
  { id: "survey_all", text: "Survey remaining 5 planets", count: 10 },
  { id: "return", text: "Return to Home Station" }
];
