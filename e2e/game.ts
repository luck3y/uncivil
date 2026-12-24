// Plays the built game as a person would: finds the words on the screen and clicks on them. The game is one canvas, so what
// is on it is read from Phaser (window.__game, which main.ts sets when a program drives the browser).

import { expect, test as base, type Page } from '@playwright/test';
import type * as Phaser from 'phaser';

const TILE = 44, MAP_X = 8, MAP_Y = 52;

/** What the tests look at in a battle. */
interface Battle extends Phaser.Scene {
  mode: string;
  state: { turn: number; active: string; result?: unknown; units: { id: string; x: number; y: number; hp: number; acted: boolean; side: string }[] };
  snapshot: { state: unknown } | null;
  pace: (fast: boolean) => void;
}

export class Game {
  constructor(readonly page: Page) {}

  async open() {
    await this.page.goto('./');
    await this.page.waitForFunction(() => window.__game?.scene.isActive('title'));
    // Without a graphics card a picture takes far longer to draw than the game to think: draw one frame in four
    await this.page.evaluate(() => {
      const g = window.__game!;
      let n = 0;
      g.loop.callback = (time: number, delta: number) => (n++ % 4 ? g.headlessStep(time, delta) : g.step(time, delta));
    });
    await this.sees('Options');
  }

  /** The words on the screen, those on top last, with the middle of each on the canvas. */
  private words() {
    return this.page.evaluate(() => {
      const out: { text: string; x: number; y: number }[] = [];
      const walk = (o: Phaser.GameObjects.GameObject) => {
        const t = o as Phaser.GameObjects.Text & { list?: Phaser.GameObjects.GameObject[] };
        if (t.visible === false || t.alpha === 0) return;
        if (t.type === 'Text' && t.text) {
          const b = t.getBounds();
          const cam = t.scene.cameras.main; // a phone's screen is wider than the game's 1280
          out.push({ text: t.text.replace(/\s+/g, ' '), x: (b.centerX - cam.worldView.x) * cam.zoom, y: (b.centerY - cam.worldView.y) * cam.zoom });
        }
        t.list?.forEach(walk);
      };
      for (const s of window.__game!.scene.getScenes(true)) [...s.children.list].sort((a, b) => ((a as Phaser.GameObjects.Text).depth ?? 0) - ((b as Phaser.GameObjects.Text).depth ?? 0)).forEach(walk);
      return out;
    });
  }

  private async find(text: string | RegExp) {
    return (await this.words()).filter((w) => (typeof text === 'string' ? w.text === text : text.test(w.text))).at(-1);
  }

  async shows(text: string | RegExp) {
    return !!(await this.find(text));
  }

  async sees(text: string | RegExp) {
    await expect.poll(async () => !!(await this.find(text)), { message: `"${text}" is on the screen`, timeout: 15_000 }).toBe(true);
  }

  /** Click a place on the canvas, in the game's own measure: 1280 by 720, or wider on a phone. */
  async clickAt(x: number, y: number) {
    const box = (await this.page.locator('#game canvas').boundingBox())!;
    const k = box.width / (await this.page.evaluate(() => window.__game!.scale.width));
    await this.page.mouse.move(box.x + x * k, box.y + y * k);
    await this.page.mouse.down();
    await this.page.waitForTimeout(40); // Phaser looks at the mouse once a frame
    await this.page.mouse.up();
    await this.page.waitForTimeout(40);
  }

  async press(text: string | RegExp) {
    await this.sees(text);
    const w = (await this.find(text))!;
    await this.clickAt(w.x, w.y);
  }

  async at(scene: string) {
    await expect.poll(() => this.page.evaluate(() => window.__game!.scene.getScenes(true).map((s) => s.scene.key)), { message: `the ${scene} screen is open`, timeout: 15_000 }).toEqual([scene]);
  }

  // --- battles ---

  /** Turn a switch in the options on, and close them again. */
  async option(name: string) {
    await this.press('Options');
    await this.press(name);
    await this.press('Options');
  }

  async start(battle: RegExp, how: string) {
    await this.press('Play game');
    await this.press('Select battle');
    await this.at('select');
    await this.press(battle);
    await this.press(how);
    await this.at('battle');
  }

  battle<T>(read: (b: Battle) => T): Promise<T> {
    return this.page.evaluate(`(${read.toString()})(window.__game.scene.getScene('battle'))`) as Promise<T>;
  }

  /** Until the player can give orders. */
  ready() {
    return expect.poll(() => this.battle((b) => b.mode), { message: 'the player can give orders', timeout: 30_000 }).toBe('idle');
  }

  async unit(id: string) {
    return (await this.battle((b) => b.state.units)).find((u) => u.id === id);
  }

  clickTile(x: number, y: number) {
    return this.clickAt(MAP_X + (x + 0.5) * TILE, MAP_Y + (y + 0.5) * TILE);
  }

  /** From now on animations and pauses are 50 times faster, and the game thinks as often as it can instead of once a frame. */
  async hurry() {
    await this.page.evaluate(() => {
      const w = window as Window & { __hurrying?: boolean };
      if (w.__hurrying) return;
      w.__hurrying = true;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        window.__game!.headlessStep(performance.now(), 16);
        port2.postMessage(0);
      };
      port2.postMessage(0);
    });
    await this.battle((b) => {
      const fast = () => {
        b.tweens.timeScale = b.time.timeScale = b.anims.globalTimeScale = 50;
      };
      b.pace = fast;
      fast();
    });
  }
}

/** A test with the game open on its main menu. It fails if the page reports an error or a file is missing. */
export const test = base.extend<{ game: Game; phone: boolean }>({
  phone: [false, { option: true }],
  game: async ({ page, phone }, use) => {
    const wrong: string[] = [];
    page.on('pageerror', (e) => wrong.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && wrong.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`));
    // nothing but the game itself: no form, no outside page
    await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    if (phone) await page.addInitScript(() => localStorage.setItem('uncivil.phoneLayout', 'on'));
    const game = new Game(page);
    await game.open();
    await use(game);
    expect(wrong, 'errors in the browser').toEqual([]);
  },
});
export { expect };
