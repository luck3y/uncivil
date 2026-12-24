// When nobody has touched the main menu for a while, the music goes over to Beautiful Dreamer, and far away on the horizon
// the crab sways to it. The longer it is left alone, the nearer it comes. At the first touch it is gone.

import type * as Phaser from 'phaser';
import { music } from '../audio/music';
import { CRAB_FRAME, CRAB_KEY, CRAB_POSE } from './crab';
import { dreamAt, QUIET_MS } from './crabDreamPath';
import { drawBrush } from './menu';

const TOUCHES = ['mousemove', 'mousedown', 'pointerdown', 'touchstart', 'keydown', 'wheel'] as const;

/** Watch the main menu. `free` says whether nothing else is going on in it, and `depth` puts the crab behind the buttons. */
export function dreamWhenIdle(scene: Phaser.Scene, picture: { left: number; top: number; scale: number }, depth: number, free: () => boolean) {
  let still = 0;
  let crab: Phaser.GameObjects.Image | null = null;
  let brush: Phaser.GameObjects.Image | null = null;
  let seen: { x: number; y: number } | null = null;

  const wake = () => {
    still = 0;
    if (!crab) return;
    const gone = crab;
    crab = null;
    music.play('title');
    scene.tweens.add({ targets: gone, alpha: 0, duration: 250, onComplete: () => gone.destroy() });
    scene.time.delayedCall(250, () => crab || brush?.setVisible(false));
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
      brush = (brush ?? drawBrush(scene, picture))?.setDepth(depth).setVisible(true) ?? null;
      music.play('idle');
    }
    const at = dreamAt(ms);
    crab
      .setPosition(picture.left + at.x * picture.scale, picture.top + at.feet * picture.scale)
      .setScale((at.tall * picture.scale) / CRAB_FRAME)
      .setAngle(at.tilt)
      .setAlpha(Math.min(1, ms / 3000));
  };

  for (const t of TOUCHES) window.addEventListener(t, touched, { passive: true, capture: true });
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => {
    for (const t of TOUCHES) window.removeEventListener(t, touched, { capture: true });
    scene.events.off('update', tick);
  });
}
