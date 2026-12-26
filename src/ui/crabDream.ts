// When nobody has touched the main menu for a while, the music goes over to Beautiful Dreamer, the generals give way to a field with two armies, and far away the crab
// comes over the top of the hills, swaying to it. The longer it is left alone, the nearer it comes. At the first touch it is gone, with a zap and a scuttle.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { CRAB_FRAME, CRAB_KEY, CRAB_LASER_POSE, CRAB_POSE, CRAB_ZAP, ZAP } from './crab';
import { crackling, dreamAt, LAST_TALL, QUIET_MS } from './crabDreamPath';
import { drawBush, drawField } from './menu';

/** The scale of the lightning pose, as a share of that of the others: as wide as the crab is in those, so that it still fits beside the cannon. */
const LIT_SCALE = 107 / 239;
const BOLT_EVERY = 110;

const TOUCHES = ['mousemove', 'mousedown', 'pointerdown', 'touchstart', 'keydown', 'wheel'] as const;

/** Watch the main menu. `free` says whether nothing else is going on in it, and `depth` puts the crab between the picture and all the rest. */
export function dreamWhenIdle(scene: Phaser.Scene, picture: { left: number; top: number; scale: number }, depth: number, free: () => boolean) {
  let still = 0;
  let crab: Phaser.GameObjects.Image | null = null;
  let bush: Phaser.GameObjects.Image | null = null;
  let fieldAway: (() => void) | null = null;
  let boltAt = 0;
  let seen: { x: number; y: number } | null = null;

  const wake = () => {
    still = boltAt = 0;
    if (!crab) return;
    const gone = crab;
    const near = Math.min(1, gone.displayHeight / (LAST_TALL * picture.scale));
    sfx.play((s, t) => s.vanish(t, near));
    crab = null;
    fieldAway?.();
    fieldAway = null;
    music.play('title');
    scene.tweens.add({ targets: gone, alpha: 0, duration: 250, onComplete: () => gone.destroy() });
    scene.time.delayedCall(250, () => crab || bush?.setVisible(false));
  };
  /** A bolt flickers somewhere over its shell. */
  const bolt = (x: number, feet: number, tall: number) => {
    const frame = Phaser.Utils.Array.GetRandom([ZAP.bolt, ZAP.lightning, ZAP.crackle, ZAP.spark]);
    const s = scene.add
      .image(x + (Math.random() - 0.5) * tall * 0.7, feet - tall * (0.2 + Math.random() * 0.55), CRAB_ZAP, frame)
      .setScale((tall / 300) * (0.8 + Math.random() * 0.8))
      .setRotation(Math.random() * Math.PI * 2)
      .setDepth(depth)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: s, alpha: 0, duration: 260, onComplete: () => s.destroy() });
  };
  const touched = (e: Event) => {
    // browsers send a move for a mouse that lies still when the picture under it changes
    if (e.type === 'mousemove') {
      const { clientX: x, clientY: y } = e as MouseEvent;
      const moved = !seen || Math.hypot(x - seen.x, y - seen.y) > 2;
      if (!moved) return;
      seen = { x, y };
    }
    wake();
  };
  const tick = (_time: number, delta: number) => {
    if (!free()) return wake();
    still += delta * scene.time.timeScale;
    const ms = still - QUIET_MS;
    if (ms < 0 || !scene.textures.exists(CRAB_KEY)) return;
    if (!crab) {
      crab = scene.add.image(0, 0, CRAB_KEY, CRAB_POSE.stand).setOrigin(0.5, 1).setDepth(depth).setName('dreaming-crab');
      fieldAway = drawField(scene, picture);
      bush = (bush ?? drawBush(scene, picture))?.setDepth(depth).setVisible(true) ?? null;
      music.play('idle');
    }
    const at = dreamAt(ms);
    const [x, feet, tall] = [picture.left + at.x * picture.scale, picture.top + at.feet * picture.scale, at.tall * picture.scale];
    const lit = at.risen === 1 && crackling(ms) && scene.textures.exists(CRAB_LASER_POSE);
    if (lit && still >= boltAt && scene.textures.exists(CRAB_ZAP)) {
      bolt(x, feet, tall);
      boltAt = still + BOLT_EVERY;
    }
    if (lit) crab.setTexture(CRAB_LASER_POSE);
    else crab.setTexture(CRAB_KEY, CRAB_POSE.stand);
    crab
      .setPosition(x, feet + tall * (1 - at.risen)) // what is still behind the ridge is cut off
      .setScale((tall / CRAB_FRAME) * (lit ? LIT_SCALE : 1))
      .setAngle(at.tilt);
    if (at.risen < 1) crab.setCrop(0, 0, crab.frame.realWidth, Math.max(1, crab.frame.realHeight * at.risen));
    else crab.setCrop();
  };

  for (const t of TOUCHES) window.addEventListener(t, touched, { passive: true, capture: true });
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => {
    for (const t of TOUCHES) window.removeEventListener(t, touched, { capture: true });
    scene.events.off('update', tick);
  });
}
