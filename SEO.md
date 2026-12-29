# Search engines

How the site is made to be found, why it is made that way, and what to do when the game changes. Read this before adding or changing a page of the site, or what `index.html` tells search engines.

What the site has, page by page, is in the [README](README.md), under Found by search engines. This file is the reasoning and the rules. What is still to do is in [TODO.md](TODO.md), under The site and search engines.

Contents: [1. The problem](#1-the-problem) · [2. The rules](#2-the-rules) · [3. When the game changes](#3-when-the-game-changes) · [4. Adding a kind of page](#4-adding-a-kind-of-page) · [5. Decided against](#5-decided-against) · [6. Outside the repository](#6-outside-the-repository) · [7. Checking the live site](#7-checking-the-live-site)

## 1. The problem

The game is drawn on a canvas. A search engine reads HTML, and most crawlers other than Google's do not run JavaScript at all, so nothing in the game itself can be found: not a battle's name, not a commander, not a rule.

The answer is plain pages beside the game, written by the build from the game's own data (`scripts/site.ts`, the last step of `npm run build`). They are static files in `dist/`, with no script in them: the music plays in the browser's own `<audio>`. Only the generator is in the repository.

Two things follow from making them from the game's data:

- **A page cannot say what the game does not have.** Battles that are put away have no page, and their commanders, places and kinds of unit are on none.
- **Nothing is kept twice.** Portraits are cut out of the game's sheets at build time, the rules come from `RULES.md`, the changes from `CHANGES.md`. A change to the game shows on the site with the next push, with no second place to edit.

## 2. The rules

These come from Google's own documentation as it stood in December 2026 (the pages are listed at the end). Where Bing differs it is said.

1. **Text that matters is real HTML.** Canvas text is not in the page. Pictures are `<img src>` with words in `alt` that describe them; a picture set as a CSS background is not indexed.
2. **Every page has its own title, description and address.** The title names the thing first and the game last (`Battle of Gettysburg (1863): play it free in your browser | Most Uncivil`), because a long title is cut at the end. A description has no length limit, but only the first 150 characters or so are shown, so the pitch comes first and the detail after.
3. **One address for one page.** Each page names its own address as the one to index (`rel="canonical"`), in the HTML as it is served. `/?battle=gettysburg` shows the home page, and the home page's canonical address is `/`, so the link costs nothing.
4. **Links are `<a href>`.** A crawler follows nothing else. Every page is reachable from the home page by links, and says where it is in the site (breadcrumbs, shown and in the data).
5. **Say only what is true, and what the page shows.** Structured data has to match what a reader sees. The game has no rating, because nobody has rated it: a made-up one breaks the rules and can get the whole site's data ignored. Without a rating there is no star listing as software, and that is accepted.
6. **The game is a `VideoGame` and a `WebApplication` together.** A `VideoGame` alone is not listed as software. `applicationCategory` is `GameApplication`, the offer has price 0.
7. **The site's name is on the home page only:** `WebSite` with `name`, `url` and other names it goes by, the bare domain last. `og:site_name` and the titles use the same name.
8. **The sitemap tells the truth about dates.** Only `<loc>` and `<lastmod>` are read; `priority` and `changefreq` are ignored. A date is believed only while it is accurate, so a page that did not change keeps its day (`datesOf` in `scripts/site.ts`, see the README). Never give every page today's date.
9. **A wrong address answers 404.** `404.html` is served with that status, is kept out of the index, and links from the top of the site because it is shown at any address.
10. **Pictures are named for what they show:** `gettysburg-map.jpg`, `robert-e-lee.png`. The name is read too. A picture used on several pages has one address.
11. **The picture that stands for a page** (`og:image`, `primaryImageOfPage`) shows what the page is about and is large: the battle's map for a battle. Not a logo, and not a picture of text.
12. **Pages are worth reading by themselves.** Many thin pages that differ in a name only do harm. That is why the commanders are on a page for each side and not on 155 pages of three sentences, and why a place's story is on its battle's page.
13. **Nothing that looks like a key or a token is published,** in a page or as a file. See [Decided against](#5-decided-against).

Wording follows [STYLE.md](STYLE.md): the pages are text that a player reads.

## 3. When the game changes

Most changes need nothing: the pages are built from the data. `tests/site.test.ts` fails for the rest, and says what is missing.

| What changed | What to do |
| --- | --- |
| A rule, in `RULES.md` | Nothing. `/rules/` is chapters 1 to 13 of that file. Only the six first steps at the top of the page are written by hand, in `rulesPage`. |
| A major change, in `CHANGES.md` | Nothing. `/changes/` is that file. |
| A battle's text, units, commanders or objectives | Nothing. |
| A battle's map | Take its picture again: `npm run build`, then `npx tsx scripts/site-shots.ts gettysburg`. |
| A campaign comes back, or a battle is added to those on offer | Take the maps of its battles the same way. The test fails until each has one in `site/shots/`. |
| A new person in a battle on offer | They need a portrait in a sheet (`src/ui/portraitSheets.ts`) and an entry with a Wikipedia article in `src/scenario/people.ts`. Made-up people are left off the site. |
| A new place on a map | It needs its picture in `src/assets/places/`, as the Places screen does. |
| A tune is added or changed | Record it: `npx tsx scripts/site-music.ts`. The test fails until the recording is of the tune as it is. |
| A new kind of unit | Its notes in `src/ui/unitNotes.ts`, as the Unit types screen needs. It is on `/units/` once a battle on offer has one. |
| The usual Army style | `UNIT_SHEET` and `UNIT_FRAMES` in `scripts/site.ts` name the set that `/units/` is cut from. |
| `index.html` | Keep the marks that the build fills: `<!-- site:picture -->`, `<!-- site:battles -->`, `"softwareVersion": ""`, `"dateModified": ""`. Keep the `google-site-verification` tag. Say nothing in the description or the text under the game that is not on offer. |
| A battle's title | Its address changes with it (`slug` in `src/battleLink.ts`). The old address then answers 404, and what search engines knew of the page is lost: avoid it for a battle that is already found. |

## 4. Adding a kind of page

In `scripts/site.ts`:

1. Write a function that returns a `Page` (and the pictures it needs, as `Copy` or `Cut`), using `page(head, body)` for the whole document. Give it a title, a description and `crumbs` of its own.
2. Add it to `sitePages`. `listed: true` puts it in the sitemap.
3. Link to it: from the pages that are about the same thing, from the home page's text in `index.html`, and from the bar on top if it is one of the main ones.
4. Add what it must hold to `tests/site.test.ts`. The tests that run over every page already check its title, description, heading, address, breadcrumbs, links, pictures and their words.
5. Add it to the README and to the list at the top of `scripts/site.ts`.

A page made from one of the project's notes goes through `scripts/markdown.ts`, which knows the little Markdown that the notes use.

## 5. Decided against

- **A rating, reviews or anything else made up** for a richer listing.
- **IndexNow,** which tells Bing and others of a change at once: it needs a key file on the site. Bing's older way with a key in the request only could not be confirmed to exist any more. The engines read the sitemap by themselves, usually within days.
- **Analytics snippets with a token in the page.** One was added and taken out again.
- **A page for each commander,** for now ([rule 12](#2-the-rules)). Worth another look when all the campaigns are back and a side has several hundred people.
- **`Event` data for the battles.** Search engines show events that are still to come.
- **FAQ data.** Its listing is no longer shown. The questions on the home page are there for the reader.
- **`llms.txt`, meta keywords, `priority` and `changefreq`:** not read.
- **Videos or pictures from elsewhere** on the pages. Period pictures in the public domain, with their credit, are what the game's newspaper already prints.
- **Giving away what is hidden in the game.** The pages of the rules and the units leave it out.

## 6. Outside the repository

- **Google Search Console** has the site and its sitemap. Worth a look there now and then: Pages (which are indexed, and why not), Enhancements (Breadcrumbs: errors in the data show here), Performance (what people searched for, which says what pages to write next), and URL inspection to ask for one page to be read again.
- **Bing Webmaster Tools** has the site and its sitemap since December 2026. Bing's index also serves DuckDuckGo, Yahoo and Ecosia. There is no form to submit a site to those.
- **To check a page's data by hand:** Google's Rich Results Test, and the Schema Markup Validator at validator.schema.org, each with the page's address.
- GitHub Pages serves the site, so there is no say over headers or redirects: an address that moves cannot be redirected, only left to answer 404.

## 7. Checking the live site

- `https://uncivil.zaptillion.net/version.json` has the commit that is live.
- `https://uncivil.zaptillion.net/sitemap.xml` has every page and its day; `site-pages.json` beside it has the fingerprint that each day goes by.
- A battle's page, `/battles/gettysburg/`, should answer 200, and `/nothing-here` 404.
- `npm run build` here ends with a line such as `site: 30 pages, 411 pictures, sitemap.xml`. A build here dates every page today; only the published build asks the site for the days before.

Not measured yet: how fast the home page loads for a first visitor, which search engines also weigh.

## Where the rules come from

- Google Search Central: SEO starter guide, title links, snippets, site names, image SEO, sitemaps, structured data for software apps and breadcrumbs, JavaScript SEO basics (developers.google.com/search/docs).
- Bing: IndexNow, getting started (bing.com/indexnow/getstarted).
