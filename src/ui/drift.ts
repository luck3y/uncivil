// Which way the fog drifts over the map, and how fast. No drawing here: see fog.ts.

/** Pixels a second the fog moves to the right and down. `wind` is where it comes from, 0-7 clockwise from the north, at `mph`. In a calm it still creeps along. */
export function fogDrift(wind: number, mph: number): { x: number; y: number } {
  const from = ((mph ? wind : 6) * Math.PI) / 4;
  const speed = Math.min(16, 5 + mph * 0.6);
  // the banks lie from side to side, so they move less up and down than along
  return { x: -Math.sin(from) * speed || 0, y: Math.cos(from) * speed * 0.6 || 0 };
}
