import * as Phaser from 'phaser';
import { AchievementsScene } from './scenes/AchievementsScene';
import { UnitsScene } from './scenes/UnitsScene';
import { BattleScene } from './scenes/BattleScene';
import { CampaignScene } from './scenes/CampaignScene';
import { GalleryScene } from './scenes/GalleryScene';
import { SelectScene } from './scenes/SelectScene';
import { TitleScene } from './scenes/TitleScene';
import { loadFonts } from './ui/fonts';
import { watchErrors } from './ui/bugReport';
import { GAME_H, GAME_W } from './ui/theme';

watchErrors();

void loadFonts().then(() => {
  document.getElementById('loading')?.remove();
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_W,
    height: GAME_H,
    backgroundColor: '#1b1712',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [TitleScene, SelectScene, CampaignScene, GalleryScene, AchievementsScene, UnitsScene, BattleScene],
  });
});
