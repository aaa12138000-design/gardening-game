// A small seeded random number generator (xorshift32 with a splitmix-style
// seed scramble): the same seed gives the same garden, which is what makes the
// screenshot scenes repeatable. Written for this game; no library involved.

export function createRandom(seed) {
  let state = (seed ^ 0x9e3779b9) >>> 0;
  if (state === 0) state = 0x85ebca6b;
  // Scramble the seed once so seeds 1, 2, 3 do not start near each other.
  state ^= state >>> 16;
  state = Math.imul(state, 0x7feb352d);
  state ^= state >>> 15;
  state = Math.imul(state, 0x846ca68b);
  state ^= state >>> 16;
  return function random() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
