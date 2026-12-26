import { drawMoon } from './moon';
import { GameObjects, Math as PhaserMath, type Scene } from 'phaser';
import type { GameState, Weather } from '../engine/types';
import { temperature, WEATHER, weatherNow, windFrom } from '../engine/weather';
import { timeOf } from '../engine/clock';
import { lettering } from './theme';
import { drawInfoPlate, PLATE_H, PLATES } from './topBar';

const H = PLATE_H;
/** Where the picture, the vane and the words beside each are: over the whole plate, or close together on a phone. */
const WIDE = { picture: 34, words: 62, room: 118, vane: 210, wind: 236 };
const CLOSE = { picture: 27, words: 85, room: 48, vane: 63, wind: 85 };
const [CLOUD, DARK_CLOUD, DROP, SUN, MOON, VANE] = [0xd8d8d0, 0x8d929a, 0x9cc8f0, 0xffd84a, 0xe8ecf6, 0xfffdf0];

/** The weather now: a picture of it, a vane that points to where the wind comes from, and in words with the temperature. */
export class WeatherTile extends GameObjects.Container {
  private art: GameObjects.Graphics;
  private top: GameObjects.Text;
  private foot: GameObjects.Text;
  private wind: GameObjects.Text;
  private speed: GameObjects.Text;
  private shown = '';

  static width = (compact: boolean) => (compact ? 146 : PLATES.weather.w);

  private readonly at: typeof WIDE;

  /** `x` and `y` are its top left corner. `compact`: figures only, for the phone. */
  constructor(scene: Scene, x: number, y: number, private compact = false) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.at = compact ? CLOSE : WIDE;
    const line = (x: number, y: number, bold: boolean) => scene.add.text(x, y, '', { ...lettering(bold ? 14 : 13, bold ? 'bold' : ''), color: bold ? '#fffdf0' : '#b4c3ea' }).setOrigin(0, 0.5);
    this.top = line(this.at.words, 12, true);
    this.foot = line(this.at.words, 26, false);
    this.wind = line(this.at.wind, 12, true).setVisible(!compact);
    this.speed = line(this.at.wind, 26, false).setVisible(!compact);
    this.add([this.art, this.top, this.foot, this.wind, this.speed]);
    this.setSize(WeatherTile.width(compact), H);
  }

  show(state: GameState) {
    const { sky } = state;
    this.setVisible(!!sky);
    if (!sky) return;
    const now = weatherNow(state);
    const time = timeOf(state);
    const night = !!time?.moon;
    const warm = temperature(state);
    // in historical mode what was not written down is an estimate, and says so
    const about = state.scenario.asItWas && sky.temp === undefined ? '~' : '';
    const key = [now, night, time?.phase, warm, sky.wind, sky.mph, about].join();
    if (key === this.shown) return;
    this.shown = key;
    const wind = sky.mph ? `${windFrom(sky)} ${sky.mph}` : 'Calm';
    this.top.setText(this.compact ? `${about}${warm}°F` : WEATHER[now].name);
    this.foot.setText(this.compact ? wind : `${about}${warm}°F`);
    this.wind.setText(sky.mph ? `${windFrom(sky)} wind` : 'No wind');
    this.speed.setText(sky.mph ? `${sky.mph} mph` : 'Calm');
    for (const t of [this.top, this.foot]) t.setScale(Math.min(1, this.at.room / Math.max(1, t.width)));
    const g = this.art.clear();
    drawInfoPlate(g, 0, 0, this.width, H);
    drawWeather(g, now, this.at.picture, H / 2, night, time?.phase);
    drawVane(g, this.at.vane, H / 2 + 1, sky.wind, sky.mph);
  }
}

/** A small picture of the weather, about 30 wide, that needs no color to be told from the others. */
function drawWeather(g: GameObjects.Graphics, weather: Weather, x: number, y: number, night: boolean, phase = 0.5) {
  const orb = (ox: number, oy: number, r: number) => {
    if (night) {
      drawMoon(g, ox, oy, r + 1, phase, MOON, 0x4a5a90);
      return;
    }
    g.lineStyle(1.5, SUN, 1);
    for (let i = 0; i < 8; i++) {
      const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
      g.lineBetween(ox + c * (r + 2), oy + s * (r + 2), ox + c * (r + 5), oy + s * (r + 5));
    }
    g.fillStyle(SUN, 1).fillCircle(ox, oy, r);
  };
  const cloud = (oy: number, color: number) => g.fillStyle(color, 1).fillCircle(x - 7, oy, 5).fillCircle(x, oy - 4, 7).fillCircle(x + 7, oy, 5).fillRect(x - 7, oy, 14, 5);
  if (weather === 'clear') return orb(x, y, 7);
  if (weather === 'cloudy') {
    orb(x + 6, y - 6, 5);
    cloud(y + 4, CLOUD);
    return;
  }
  if (weather === 'fog') {
    // a cloud that lies on wavy ground mist: three straight lines would be the sign for a menu
    cloud(y - 3, CLOUD);
    for (const [dy, half] of [[6, 13], [11, 9]]) {
      const wave = Array.from({ length: 2 * half + 1 }, (_, i) => new PhaserMath.Vector2(x - half + i, y + dy + 1.6 * Math.sin((i * Math.PI) / 4.5)));
      g.lineStyle(2.2, DARK_CLOUD, 1).strokePoints(wave);
    }
    return;
  }
  cloud(y - 5, weather === 'snow' || weather === 'rain' ? CLOUD : DARK_CLOUD);
  if (weather === 'snow') {
    g.fillStyle(0xffffff, 1);
    for (const [dx, dy] of [[-8, 5], [0, 7], [8, 5], [-4, 12], [5, 13]]) g.fillCircle(x + dx, y + dy, 1.8);
  } else if (weather === 'storm') {
    g.fillStyle(SUN, 1).fillPoints([[1, 1], [-5, 9], [-1, 9], [-4, 16], [6, 6], [1, 6], [4, 1]].map(([dx, dy]) => new PhaserMath.Vector2(x + dx, y + dy)), true);
  } else {
    g.lineStyle(weather === 'downpour' ? 2.5 : 1.8, DROP, 1);
    const drops = weather === 'downpour' ? [-10, -5, 0, 5, 10] : [-6, 1, 8];
    for (const dx of drops) g.lineBetween(x + dx, y + 3, x + dx - (weather === 'downpour' ? 4 : 2), y + (weather === 'downpour' ? 15 : 10));
  }
}

/** A weather vane from above: the arrow points to where the wind comes from, over the four quarters with a mark at the north. */
function drawVane(g: GameObjects.Graphics, x: number, y: number, wind: number, mph: number) {
  g.lineStyle(1, 0x8a97bd, 1).strokeCircle(x, y, 14);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    g.lineBetween(x + Math.sin(a) * 11, y - Math.cos(a) * 11, x + Math.sin(a) * 14, y - Math.cos(a) * 14);
  }
  g.fillStyle(VANE, 1).fillTriangle(x - 3, y - 13, x + 3, y - 13, x, y - 18);
  if (!mph) {
    g.fillCircle(x, y, 3);
    return;
  }
  const a = (wind * Math.PI) / 4;
  const p = (along: number, side: number) => new PhaserMath.Vector2(x + Math.sin(a) * along + Math.cos(a) * side, y - Math.cos(a) * along + Math.sin(a) * side);
  g.fillPoints([p(12, 0), p(4, 5), p(4, 1.2), p(-6, 1.2), p(-7, 3.5), p(-12, 3.5), p(-12, -3.5), p(-7, -3.5), p(-6, -1.2), p(4, -1.2), p(4, -5)], true);
}
