// A tiny seeded random generator so staged screenshots and sand speckles
// come out identical on every load, while live matches still vary by seed.

export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return {
    next() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      state >>>= 0;
      return state / 4294967296;
    },
    range(low, high) {
      return low + this.next() * (high - low);
    },
    pick(items) {
      return items[Math.floor(this.next() * items.length) % items.length];
    },
  };
}
