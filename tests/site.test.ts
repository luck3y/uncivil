// The plain pages of the site, which search engines read (scripts/site.ts): one for each battle on offer, their list,
// the commanders, the places, the rules, the page for a wrong address and the sitemap; and what the game's own page says about itself.

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { anchorOf, markdown } from '../scripts/markdown';
import { addressOf, datesOf, finishHome, jpegSize, madeFrom, openBattles, shotOf, SITE, siteMap, sitePages, slug, tuneSource } from '../scripts/site';
import { PLAYED_TUNES } from '../src/audio/allTunes';
import { askedBattle, battleLink } from '../src/battleLink';
import { UNIT_STATS } from '../src/engine/data';
import { cut, pngSize, readPng, writePng } from '../scripts/png';
import { BATTLES } from '../src/scenario/index';
import { OFFERED } from '../src/scenario/openPlans';
import { everyone } from '../src/scenario/people';
import { everyPlace } from '../src/scenario/places';
import { UNIT_NOTES } from '../src/ui/unitNotes';

const { pages, copies, cuts } = sitePages(jpegSize, readFileSync('RULES.md', 'utf8'), readFileSync('CHANGES.md', 'utf8'));
const home = readFileSync('index.html', 'utf8');
const battles = openBattles();
const pageOf = (file: string) => pages.find((p) => p.file === file)!;
const one = (html: string, find: RegExp) => [...html.matchAll(find)].map((m) => m[1]);
const titleOf = (html: string) => one(html, /<title>([^<]*)<\/title>/g);
const describedAs = (html: string) => one(html, /<meta name="description" content="([^"]*)"/g);
/** What a page tells search engines about itself, as schema.org objects. */
const dataOf = (html: string) => one(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap((json) => (JSON.parse(json) as { '@graph': Record<string, unknown>[] })['@graph']);

describe('the names of the pages', () => {
  it('are made of the battle names, in small letters with hyphens', () => {
    expect(slug("Gaines's Mill")).toBe('gaines-mill');
    expect(slug("Sailor's Creek")).toBe('sailors-creek');
    expect(slug('The Wilderness')).toBe('the-wilderness');
    expect(slug('Appomattox Court House')).toBe('appomattox-court-house');
  });

  it('are different for every battle in the game, so that one coming back keeps a page of its own', () => {
    expect(new Set(BATTLES.map((b) => slug(b.title))).size).toBe(BATTLES.length);
  });
});

describe('the pages of the battles', () => {
  it('has one for every battle that can be played for now, and for no other', () => {
    expect(pages.filter((p) => /^battles\/.+\/index\.html$/.test(p.file)).map((p) => p.file)).toEqual(battles.map((b) => `battles/${slug(b.title)}/index.html`));
    expect(battles[0].id).toBe('fort-sumter-1861');
    if (OFFERED.only) expect(pages.some((p) => p.file.includes('shiloh'))).toBe(false);
  });

  it('gives every page a title and a description of its own, one heading, and its own address as the one to index', () => {
    const listed = pages.filter((p) => p.listed);
    for (const p of listed) {
      expect(titleOf(p.html), p.file).toHaveLength(1);
      expect(describedAs(p.html), p.file).toHaveLength(1);
      expect(one(p.html, /<(h1)[ >]/g), p.file).toHaveLength(1);
      expect(one(p.html, /<link rel="canonical" href="([^"]*)"/g), p.file).toEqual([addressOf(p.file)]);
      expect(p.html, p.file).toContain('<html lang="en">');
    }
    expect(new Set(listed.map((p) => titleOf(p.html)[0])).size).toBe(listed.length);
    expect(new Set(listed.map((p) => describedAs(p.html)[0])).size).toBe(listed.length);
  });

  it('says of each battle what the game has: the commanders, the orders of the sides that can be led, the units and what really happened', () => {
    for (const b of battles) {
      const { html } = pageOf(`battles/${slug(b.title)}/index.html`);
      const text = html.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
      expect(html, b.id).toContain(`<h1>${b.title.replace(/&/g, '&amp;')}</h1>`);
      for (const c of b.characters.filter((ch) => ch.side !== 'neutral')) expect(text, `${b.id}: ${c.name}`).toContain(c.name);
      for (const u of b.units) expect(text, `${b.id}: ${u.name}`).toContain(u.name);
      expect(html, b.id).toContain('<h2>What really happened</h2>');
      expect(html.includes('<h3>As the Confederate</h3>'), b.id).toBe(b.onlySide !== 'union');
      expect(html, b.id).toContain('<strong>You win:</strong>');
    }
  });

  it('names beside each unit the commander it is under', () => {
    const gettysburg = pageOf('battles/gettysburg/index.html').html;
    expect(gettysburg).toContain('<li>1st Brigade (Gamble) <span class="when">(Col. William Gamble, under <a href="../../commanders/union/#buford">John Buford</a>');
    for (const b of battles) {
      const html = pageOf(`battles/${slug(b.title)}/index.html`).html;
      const rows = one(html, /<li>([^\n]*<span class="when">[^\n]*)<\/li>/g);
      for (const c of b.characters.filter((x) => x.units?.length)) {
        for (const u of [...b.units, ...b.reinforcements.flatMap((r) => r.units)].filter((x) => c.units!.includes(x.id))) {
          // both sides can have a unit of one name: the Second Corps Artillery of the Wilderness
          const mine = rows.map((r) => r.replace(/&quot;/g, '"').replace(/&amp;/g, '&')).filter((r) => r.startsWith(`${u.name} `));
          expect(mine.some((r) => r.includes(c.name.replace(/ "[^"]*"/, '').split(' ').at(-1)!)), `${b.title}: ${u.name} under ${c.name}`).toBe(true);
        }
      }
    }
  });

  it('names everyone who is in the battle, with or without a unit of their own', () => {
    for (const b of battles) {
      const html = pageOf(`battles/${slug(b.title)}/index.html`).html.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      const armies = html.split('<h2>The armies on the map</h2>')[1].split('<h2')[0];
      const units = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id));
      for (const c of b.characters.filter((x) => x.id !== 'narrator')) {
        expect(html.split('<h2>The commanders</h2>')[1].split('<h2>')[0], `${b.title}: ${c.name}`).toContain(`>${c.name}<`);
        if (c.side !== 'neutral') expect(armies, `${b.title}: ${c.name} among the armies`).toContain(c.units?.some((u) => units.has(u)) ? c.name.replace(/ "[^"]*"/, '').split(' ').at(-1)! : `>${c.name}</a>`);
      }
    }
    expect(pageOf('battles/gettysburg/index.html').html).toContain('<p>With no unit of their own on the map: <a href="../../commanders/union/#meade">George G. Meade</a> (Maj. Gen., Army of the Potomac).</p>');
  });

  it('sends the reader to the game with that battle open', () => {
    for (const b of battles) expect(pageOf(`battles/${slug(b.title)}/index.html`).html, b.title).toContain(`<a class="play" href="../../${battleLink(b.title)}">Play ${b.title.replace(/'/g, "'")} now</a>`);
  });

  it('shows the map as the game draws it, with words for those who cannot see it', () => {
    for (const b of battles) {
      const { html } = pageOf(`battles/${slug(b.title)}/index.html`);
      expect(existsSync(shotOf(b)), `${shotOf(b)}: take it with scripts/site-shots.ts`).toBe(true);
      expect(html, b.id).toMatch(new RegExp(`<img src="${slug(b.title)}-map\\.jpg" width="1280" height="720" alt="The map of [^"]+"`));
    }
    expect(home).not.toMatch(/<img(?![^>]*\balt="[^"]+")/);
    for (const p of pages) expect(p.html, p.file).not.toMatch(/<img(?![^>]*\balt="[^"]+")/);
  });

  it('links only to pages and pictures that are there', () => {
    const files = new Set([...pages.map((p) => p.file), ...copies.map((c) => c.to), ...cuts.map((c) => c.to), 'index.html', 'favicon-48.png', 'icon-192.png', 'apple-touch-icon.png']);
    const ids = new Map(pages.map((p) => [p.file, new Set(one(p.html, / id="([^"]*)"/g))]));
    for (const c of copies) expect(existsSync(c.from), c.from).toBe(true);
    for (const p of pages) {
      const folder = p.file.split('/').slice(0, -1);
      for (const link of [...one(p.html, /href="([^"]*)"/g), ...one(p.html, /src="([^"]*)"/g)]) {
        if (/^https?:/.test(link)) continue;
        const [whole, place] = link.split('#');
        const [path, asks] = whole.split('?');
        // a link that opens the game on a battle has to name one that the game will open
        if (asks !== undefined) expect(askedBattle(`?${asks.replace(/&amp;/g, '&')}`), `${p.file} links to ${link}`).not.toBeNull();
        const parts = link.startsWith('/') ? [] : [...folder];
        for (const step of path.split('/')) if (step === '..') parts.pop(); else if (step && step !== '.') parts.push(step);
        const to = parts.join('/');
        // a link that is only "#place" stays on its own page
        const file = !path ? p.file : files.has(to) ? to : to ? `${to}/index.html` : 'index.html';
        expect(files.has(file), `${p.file} links to ${link}`).toBe(true);
        if (place && file !== 'index.html') expect(ids.get(file)?.has(place), `${p.file} links to ${link}`).toBe(true);
      }
    }
  });

  it('tells search engines where each page is in the site, in words that the page shows', () => {
    for (const p of pages.filter((q) => q.listed)) {
      const data = dataOf(p.html);
      const crumbs = data.find((d) => d['@type'] === 'BreadcrumbList') as { itemListElement: { position: number; name: string; item: string }[] };
      expect(crumbs.itemListElement.map((c) => c.position), p.file).toEqual(crumbs.itemListElement.map((_, i) => i + 1));
      expect(crumbs.itemListElement[0].item).toBe(`${SITE}/`);
      expect(crumbs.itemListElement.at(-1)!.item).toBe(addressOf(p.file));
      for (const c of crumbs.itemListElement) expect(p.html.replace(/&amp;/g, '&'), p.file).toContain(`>${c.name}<`);
      expect((data.find((d) => d['@type'] === 'WebPage') as { name: string }).name).toBe(titleOf(p.html)[0].replace(/&amp;/g, '&'));
    }
  });
});

describe('the pages of the commanders', () => {
  const real = new Map(everyone().filter((p) => p.wikipedia).map((p) => [p.character.id, p]));
  const sideOf = (side: string) => pageOf(side === 'neutral' ? 'commanders/index.html' : `commanders/${side}/index.html`).html;

  it('has everyone who leads or speaks in a battle on offer, on the page of their side, with portrait, story and battles', () => {
    const ids = new Set(battles.flatMap((b) => b.characters.map((c) => c.id)).filter((id) => real.has(id)));
    expect(ids.size).toBeGreaterThan(100);
    for (const id of ids) {
      const p = real.get(id)!;
      const entry = new RegExp(`<section class="entry" id="${id}">([\\s\\S]*?)</section>`).exec(sideOf(p.character.side))?.[1] ?? '';
      expect(entry, id).toContain(`<img src="../${p.character.side === 'neutral' ? '' : '../'}commanders/${slug(p.character.name)}.png"`);
      expect(entry.replace(/&quot;/g, '"').replace(/&amp;/g, '&'), id).toContain(p.story!.note);
      expect(entry, id).toContain(`href="${p.wikipedia}"`);
      for (const b of battles.filter((x) => x.characters.some((c) => c.id === id))) expect(entry, `${id} at ${b.title}`).toContain(`battles/${slug(b.title)}/"`);
    }
    expect(cuts.map((c) => c.to).filter((to) => to.startsWith('commanders/')).sort()).toEqual([...ids].map((id) => `commanders/${slug(real.get(id)!.character.name)}.png`).sort());
  });

  it('names nobody from a battle that is put away, and nobody twice', () => {
    for (const side of ['union', 'confederate', 'neutral']) {
      const ids = one(sideOf(side), /<section class="entry" id="([^"]*)"/g);
      expect(new Set(ids).size, side).toBe(ids.length);
      for (const id of ids) expect(battles.some((b) => b.characters.some((c) => c.id === id && c.side === side)), id).toBe(true);
    }
  });

  it('is linked from each battle, commander by commander', () => {
    for (const b of battles) for (const c of b.characters.filter((x) => real.has(x.id) && x.side !== 'neutral')) expect(pageOf(`battles/${slug(b.title)}/index.html`).html, `${b.title}: ${c.id}`).toContain(`href="../../commanders/${c.side}/#${c.id}"`);
  });

  it('cuts every portrait out of a sheet that is there, from inside it', () => {
    const sizes = new Map<string, { width: number; height: number }>();
    for (const c of cuts) {
      if (!sizes.has(c.from)) sizes.set(c.from, pngSize(readFileSync(c.from))!);
      const sheet = sizes.get(c.from)!;
      expect(c.x >= 0 && c.y >= 0 && c.x + c.w <= sheet.width && c.y + c.h <= sheet.height, c.to).toBe(true);
      expect(c.w * c.scale, c.to).toBeGreaterThan(180);
      expect(Number.isInteger(c.scale) && c.scale >= 1, c.to).toBe(true);
    }
    for (const from of sizes.keys()) expect(readPng(readFileSync(from)).rgba.length, from).toBe(sizes.get(from)!.width * sizes.get(from)!.height * 4);
  });

  it('makes a cut larger by whole pixels, and writes it as a picture that reads back the same', () => {
    const sheet = readPng(readFileSync(cuts[0].from));
    const part = cut(sheet, { x: 9, y: 1, w: 3, h: 2 }, 4);
    expect([part.width, part.height]).toEqual([12, 8]);
    const at = (x: number, y: number) => [...part.rgba.subarray((y * 12 + x) * 4, (y * 12 + x) * 4 + 4)];
    const from = (x: number, y: number) => [...sheet.rgba.subarray((y * sheet.width + x) * 4, (y * sheet.width + x) * 4 + 4)];
    expect(at(0, 0)).toEqual(from(9, 1));
    expect(at(3, 3)).toEqual(from(9, 1));
    expect(at(11, 7)).toEqual(from(11, 2));
    const back = readPng(writePng(part));
    expect([back.width, back.height]).toEqual([12, 8]);
    expect(back.rgba.equals(part.rgba)).toBe(true);
    expect(() => cut(sheet, { x: sheet.width - 1, y: 0, w: 2, h: 1 }, 1)).toThrow();
  });
});

describe('the places', () => {
  const open = new Set(battles.map((b) => b.id));
  const places = everyPlace().filter((p) => p.battles.some((b) => open.has(b.id)));
  const hub = pageOf('places/index.html').html;

  it('are each on the page of their battles with picture and story, and on the list of places with the way there', () => {
    expect(places.length).toBeGreaterThan(100);
    for (const p of places) {
      expect(existsSync(`src/assets/places/${p.id}.png`), p.id).toBe(true);
      expect(hub, p.id).toContain(`<li id="${p.id}"><img src="../places/${p.id}.png"`);
      for (const b of battles.filter((x) => p.battles.some((y) => y.id === x.id))) {
        const html = pageOf(`battles/${slug(b.title)}/index.html`).html;
        const entry = new RegExp(`<section class="entry" id="${p.id}">([\\s\\S]*?)</section>`).exec(html)?.[1] ?? '';
        expect(entry.replace(/&quot;/g, '"').replace(/&amp;/g, '&'), `${p.id} at ${b.title}`).toContain(p.about);
        expect(entry, p.id).toContain(`<img src="../../places/${p.id}.png" width="192" height="144"`);
        expect(hub, p.id).toContain(`href="../battles/${slug(b.title)}/#${p.id}"`);
      }
    }
    expect(one(hub, /<li id="([^"]*)"/g).length).toBe(places.length);
  });
});

describe('the page of the units', () => {
  const html = pageOf('units/index.html').html;
  const all = battles.flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)]);
  const kinds = (Object.keys(UNIT_STATS) as (keyof typeof UNIT_STATS)[]).filter((t) => all.some((u) => u.type === t));

  it('has every kind of unit that fights in a battle on offer, with its picture for each side that has it, and no other kind', () => {
    expect(one(html, /<section id="([^"]*)">/g).sort()).toEqual([...kinds].sort());
    for (const t of kinds) {
      const entry = new RegExp(`<section id="${t}">([\\s\\S]*?)</section>`).exec(html)![1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      expect(entry, t).toContain(`<h3>${UNIT_STATS[t].label}</h3>`);
      expect(entry, t).toContain(UNIT_STATS[t].description);
      for (const tip of UNIT_NOTES[t].tips) expect(entry, t).toContain(tip);
      for (const side of ['union', 'confederate'] as const) {
        expect(entry.includes(`<img src="${side}-${t}.png"`), `${side} ${t}`).toBe(all.some((u) => u.type === t && u.side === side));
        expect(cuts.some((c) => c.to === `units/${side}-${t}.png`), `${side} ${t}`).toBe(all.some((u) => u.type === t && u.side === side));
      }
    }
  });

  it('names no battle that is put away', () => {
    const seen = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    for (const b of BATTLES.filter((x) => !battles.includes(x))) expect(seen, b.title).not.toContain(b.title);
  });
});

describe('the page of the music', () => {
  const html = pageOf('music/index.html').html;
  const made = JSON.parse(readFileSync('site/music/made.json', 'utf8')) as Record<string, string>;

  it('has every tune with a player, and its recording is of the tune as it is now', () => {
    expect(one(html, /<section class="tune" id="([^"]*)"/g).sort()).toEqual(PLAYED_TUNES.map((t) => t.id).sort());
    expect(Object.keys(made)).toEqual(PLAYED_TUNES.map((t) => t.id));
    for (const t of PLAYED_TUNES) {
      expect(made[t.id], `${t.id}: record it with scripts/site-music.ts`).toBe(madeFrom(t));
      expect(html, t.id).toContain(`<audio controls preload="none" src="../music/${slug(t.title)}.m4a"`);
      expect(readFileSync(tuneSource(t)).subarray(4, 11).toString('latin1'), t.id).toBe('ftypM4A');
    }
  });
});

describe('every picture', () => {
  it('has a file of its own on the site, named for what it shows', () => {
    const made = [...copies.map((c) => c.to), ...cuts.map((c) => c.to)];
    const once = new Set(made);
    // a place is on the list of places and on the pages of its battles, with the one picture
    expect(made.filter((to, i) => made.indexOf(to) !== i && !to.startsWith('places/'))).toEqual([]);
    for (const to of once) expect(to, to).toMatch(/^[a-z0-9/-]+\.(png|jpg|m4a)$/);
    for (const b of battles) expect(once.has(`battles/${slug(b.title)}/${slug(b.title)}-map.jpg`), b.title).toBe(true);
    expect(once.has('commanders/robert-e-lee.png')).toBe(true);
  });
});

describe('every page', () => {
  it('names each place on it once, so that a link there has one place to go', () => {
    for (const p of pages) {
      const ids = one(p.html, / id="([^"]*)"/g);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i), p.file).toEqual([]);
    }
  });
});

describe('the notes as pages', () => {
  const html = (md: string) => markdown(md, (href) => (href.startsWith('#gone') ? null : href));

  it('turns headings, lists, tables and what is in a line into HTML', () => {
    expect(html('## 5. Combat\n\nA **hit** by *luck*, see [damage](#damage) and [the battles](#gone), `x < 1`.')).toBe(
      '<h2 id="5-combat">5. Combat</h2>\n<p>A <strong>hit</strong> by <em>luck</em>, see <a href="#damage">damage</a> and the battles, <code>x &lt; 1</code>.</p>',
    );
    expect(html('1. one\n   - inside\n2. two\n\nBetween.\n\n3. three')).toBe('<ol>\n<li>one\n<ul>\n<li>inside\n</li></ul>\n</li>\n<li>two\n</li></ol>\n<p>Between.</p>\n<ol start="3">\n<li>three\n</li></ol>');
    expect(html('| Unit | Move |\n| --- | --- |\n| Infantry | 3 |')).toContain('<thead><tr><th scope="col">Unit</th><th scope="col">Move</th></tr></thead>\n<tbody>\n<tr><th scope="row">Infantry</th><td>3</td></tr>');
    expect(markdown('## The turn', () => null, 1)).toBe('<h3 id="the-turn">The turn</h3>');
    expect(anchorOf('Winning by objectives, and the counterattack')).toBe('winning-by-objectives-and-the-counterattack');
  });
});

describe('the page of the rules', () => {
  const rules = pageOf('rules/index.html').html;
  const seen = rules.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');

  it('is the rule book as it stands, chapter by chapter', () => {
    const chapters = [...readFileSync('RULES.md', 'utf8').matchAll(/^## (\d+\. .*)$/gm)].map((m) => m[1].trim()).filter((c) => !/The battles|crab/.test(c));
    expect(chapters.length).toBeGreaterThan(10);
    for (const c of chapters) expect(seen, c).toContain(`<h3 id="${anchorOf(c)}">${c}</h3>`);
    expect(seen).toContain('<th scope="row">Infantry</th>');
  });

  it('leaves out what is for whoever changes the game, the battles that are put away, and what is not to be given away', () => {
    expect(seen).not.toMatch(/crab|Claude|vitest|Shiloh/i);
    expect(seen).not.toMatch(/\*\*|\]\(|^\|/m);
  });

  it('has no link to a place on the page that is not there', () => {
    const ids = new Set(one(rules, / id="([^"]*)"/g));
    for (const to of one(rules, /href="#([^"]*)"/g)) expect(ids.has(to), `#${to}`).toBe(true);
  });
});

describe('the page of the changes', () => {
  const html = pageOf('changes/index.html').html;

  it('has every version of CHANGES.md, the latest first, and every change', () => {
    const notes = readFileSync('CHANGES.md', 'utf8');
    const versions = [...notes.matchAll(/^## (.*)$/gm)].map((m) => m[1].trim());
    expect(versions.length).toBeGreaterThan(50);
    expect(one(html, /<h2 id="[^"]*">([^<]*)<\/h2>/g)).toEqual(versions);
    expect([...html.split('<h1>')[1].matchAll(/<li>/g)].length).toBe([...notes.matchAll(/^\s*- /gm)].length);
    expect(html).toContain(`The latest is ${versions[0]}.`);
    expect(html).not.toContain('**');
  });
});

describe('the page for a wrong address', () => {
  const lost = pageOf('404.html');

  it('is kept out of search engines, and links from the top of the site, wherever it is shown', () => {
    expect(lost.listed).toBe(false);
    expect(lost.html).toContain('<meta name="robots" content="noindex">');
    expect(lost.html).not.toContain('rel="canonical"');
    for (const link of [...one(lost.html, /href="([^"]*)"/g), ...one(lost.html, /src="([^"]*)"/g)]) expect(link, link).toMatch(/^(\/|https:)/);
  });
});

describe('the sitemap', () => {
  const texts: Record<string, string> = { 'index.html': home, ...Object.fromEntries(pages.filter((p) => p.listed).map((p) => [p.file, p.html])) };
  const first = datesOf(texts, null, '2026-12-27');
  const map = siteMap(pages, first);

  it('lists the game and every page that is to be found, once, by its full address', () => {
    const urls = one(map, /<loc>([^<]*)<\/loc>/g);
    expect(urls).toEqual([`${SITE}/`, `${SITE}/battles/`, ...battles.map((b) => `${SITE}/battles/${slug(b.title)}/`), `${SITE}/commanders/`, `${SITE}/commanders/union/`, `${SITE}/commanders/confederate/`, `${SITE}/places/`, `${SITE}/units/`, `${SITE}/music/`, `${SITE}/rules/`, `${SITE}/changes/`]);
    expect(one(map, /<lastmod>([^<]*)<\/lastmod>/g).every((d) => d === '2026-12-27')).toBe(true);
    expect(map).not.toContain('404');
  });

  it('gives a page a new day only when the page changed, so that the days stay true', () => {
    const changed = { ...texts, 'rules/index.html': `${texts['rules/index.html']} ` };
    const next = datesOf(changed, first, '2026-12-30');
    expect(next['rules/index.html'].date).toBe('2026-12-30');
    expect(next['battles/gettysburg/index.html']).toEqual(first['battles/gettysburg/index.html']);
    expect(Object.values(next).filter((d) => d.date === '2026-12-30').length).toBe(1);
    expect(one(siteMap(pages, next), /<lastmod>([^<]*)<\/lastmod>/g).filter((d) => d === '2026-12-30').length).toBe(1);
    // a page that the site did not have, and a day that cannot be right, count as new
    expect(datesOf(texts, { ...first, 'units/index.html': { hash: first['units/index.html'].hash, date: '2027-01-05' }, 'places/index.html': undefined as never }, '2026-12-30')).toMatchObject({
      'units/index.html': { date: '2026-12-30' },
      'places/index.html': { date: '2026-12-30' },
      'rules/index.html': { date: '2026-12-27' },
    });
  });

  it('is where robots.txt says it is', () => {
    expect(readFileSync('public/robots.txt', 'utf8')).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});

describe("the game's own page", () => {
  it('says what it is to search engines, and only what the game has', () => {
    expect(titleOf(home)).toHaveLength(1);
    expect(describedAs(home)).toHaveLength(1);
    expect(one(home, /<link rel="canonical" href="([^"]*)"/g)).toEqual([`${SITE}/`]);
    expect(home).toContain('name="google-site-verification"');
    // the number of battles changes with the campaigns on offer: the build writes the list, and the words give no number
    expect(home).not.toMatch(/\b61\b|random battle/i);
    const data = dataOf(home);
    const game = data.find((d) => d['@id'] === `${SITE}/#game`)!;
    // a game alone gets no listing as software: it is a web application too
    expect(game['@type']).toEqual(['VideoGame', 'WebApplication']);
    expect(game.applicationCategory).toBe('GameApplication');
    expect((game.offers as { price: string }).price).toBe('0');
    // nobody has rated it, and a rating that is made up is against the rules of search engines
    expect(game.aggregateRating).toBeUndefined();
    expect(data.find((d) => d['@type'] === 'WebSite')).toMatchObject({ name: 'Most Uncivil', url: `${SITE}/` });
  });

  it('gets the battles and the version when it is built', () => {
    const built = finishHome(home, '1.2.3', '2026-12-27', jpegSize);
    for (const b of battles) expect(built, b.id).toContain(`<a href="./battles/${slug(b.title)}/">`);
    expect(built).toContain('"softwareVersion": "1.2.3"');
    expect(built).toContain('"dateModified": "2026-12-27"');
    expect(built).toContain('<img src="battles/gettysburg/gettysburg-map.jpg" width="1280" height="720"');
    expect(built).not.toContain('<!-- site:');
    expect(dataOf(built).length).toBe(dataOf(home).length);
    expect(() => finishHome('<html></html>', '1.2.3', '2026-12-27', jpegSize)).toThrow(/site:picture/);
  });
});
