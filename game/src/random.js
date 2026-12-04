export function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let z = Math.imul(t ^ (t >>> 15), t | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(rnd, min, max) {
  return min + rnd() * (max - min);
}

export function randomInt(rnd, min, max) {
  return Math.floor(randomRange(rnd, min, max + 1));
}

export function randomChoice(rnd, arr) {
  return arr[Math.floor(rnd() * arr.length)];
}
