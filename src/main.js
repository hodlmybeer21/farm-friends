// ============================================================
//  Farm Friends — Main Entry Point
//  A kid-friendly Pokémon-style RPG where kids collect farm animals
//  Age: 6–9 | Built with Phaser 3 + free assets
// ============================================================

import { BootScene } from './scenes/BootScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { StartScene } from './scenes/StartScene.js';

// Game configuration
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#7ec850',
  pixelArt: false,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  // Register all scenes — BootScene runs first
  scene: [BootScene, StartScene, GameScene, UIScene, BattleScene]
};

// Launch the game
const game = new Phaser.Game(config);