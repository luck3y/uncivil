// The Places screen: what they say about the maps is so, and each has its picture.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BATTLES, TUTORIAL } from '../src/scenario';
import { planOf } from '../src/scenario/campaigns';
import { captionOf, everyPlace, faceOf } from '../src/scenario/places';

const places = everyPlace();
const battles = [TUTORIAL, ...BATTLES];
/** Battles whose places are all written up. Add a campaign here when its places are in. */
const DONE = [TUTORIAL.id, ...['potomac-1', 'potomac-2', 'potomac-3', 'tennessee-1', 'tennessee-2', 'cumberland', 'sherman', 'valley', 'navy', 'far-west'].flatMap((plan) => planOf(plan).battles)];
/** Names on the maps that need no page: signs to somewhere else, and plain words. */
const PLAIN = /^(to|from) |^(Third line|Reviewing ground|Leesburg Pike|Columbia Pike|Virginia|Arkansas|Kansas|The bluff|The depot|Rifle pits|Hill by the railroad|Depot|Sheridan's line|Ford|The ravine|The ridge|The crossroads|Hoke's line|Kershaw's line)$/i;

describe('Places', () => {
  it('have an id of their own, a place in the world and something to tell', () => {
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
    for (const p of places) {
      expect(p.where, p.id).not.toBe('');
      expect(p.about.length, p.id).toBeGreaterThan(120);
      expect(p.about.length, p.id).toBeLessThan(520);
      expect(p.wikipedia, p.id).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/);
    }
  });

  it('are on the maps of their battles, under the names they give', () => {
    const lost = places.flatMap((p) => p.battles.flatMap((b) => b.labels.filter((l) => !battles.find((x) => x.id === b.id)?.labels.some((m) => m.text === l)).map((l) => `${p.id}: ${b.id} has no ${l}`)));
    expect(lost).toEqual([]);
  });

  it('never share a name on a map', () => {
    const names = places.flatMap((p) => p.battles.flatMap((b) => b.labels.map((l) => `${b.id} ${l}`)));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it.each(DONE)('leave out no name on the map of %s', (id) => {
    const known = new Set(places.flatMap((p) => p.battles.filter((b) => b.id === id).flatMap((b) => b.labels)));
    expect(battles.find((b) => b.id === id)!.labels.map((l) => l.text).filter((l) => !known.has(l) && !PLAIN.test(l))).toEqual([]);
  });

  it.each(DONE.slice(1))('have one that stands for %s, and is on its map', (id) => {
    expect(faceOf(id!)?.battles.map((b) => b.id)).toContain(id);
  });

  it('each have a picture of the right size, and there are no pictures of anything else', () => {
    const files = readdirSync('src/assets/places').filter((f) => f.endsWith('.png'));
    expect(files.sort()).toEqual(places.map((p) => `${p.id}.png`).sort());
    for (const f of files) {
      const head = readFileSync(`src/assets/places/${f}`);
      expect([head.readUInt32BE(16), head.readUInt32BE(20)], f).toEqual([192, 144]);
    }
  });
});

describe('the captions of the places', () => {
  it('are all different, and only the name where one is enough', () => {
    const said = places.map(captionOf);
    expect(said.filter((c, i) => said.indexOf(c) !== i)).toEqual([]);
    expect(captionOf(places.find((p) => p.id === 'alexanders-bridge-virginia')!)).toBe("Alexander's Bridge (Gaines's Mill)");
    expect(captionOf(places.find((p) => p.id === 'munsons-hill')!)).toBe("Munson's Hill");
  });
});
