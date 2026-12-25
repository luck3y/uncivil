// The Newspapers screen: every front page in the game is on it, except the crab's.
import { describe, expect, it } from 'vitest';
import { BATTLES } from '../src/scenario';
import { MEANWHILE } from '../src/scenario/meanwhile';
import { PAPERS, realPicture } from '../src/scenario/papers';
import { archive } from '../src/ui/frontPages';

const rows = archive();

describe('the Newspapers screen', () => {
  it('has every battle that made the news, in the order of the game', () => {
    expect(rows.flatMap((r) => r.battle ?? [])).toEqual(BATTLES.filter((b) => PAPERS[b.id]).map((b) => b.id));
  });

  it('has a page for each side that can win, and one for what really happened', () => {
    for (const r of rows.filter((x) => x.battle)) {
      const won = PAPERS[r.battle!].won;
      expect(r.papers.length, r.battle).toBe((won?.union ? 1 : 0) + (won?.confederate ? 1 : 0) + 1);
      expect(r.papers.at(-1)!.page.headline, r.battle).toBe(PAPERS[r.battle!].history.headline);
    }
  });

  it('has the news from elsewhere, and never more than three papers in a row', () => {
    const headlines = rows.flatMap((r) => r.papers.map((p) => p.page.headline));
    for (const page of Object.values(MEANWHILE)) expect(headlines).toContain(page.headline);
    for (const r of rows) expect(r.papers.length, r.title).toBeLessThanOrEqual(3);
  });

  it('says nothing of the crab', () => {
    expect(rows.flatMap((r) => r.papers).filter((p) => /\bcrab/i.test(p.page.headline))).toEqual([]);
  });
});

it('the picture for what really happened is of the side the headline is about', () => {
  for (const [id, p] of Object.entries(PAPERS)) {
    const side = p.history.picture ?? (p.realWinner === 'neither' ? 'union' : p.realWinner);
    expect(realPicture(p), id).toBe(p.pictures[side]);
  }
});
