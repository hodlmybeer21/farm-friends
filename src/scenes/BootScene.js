// BootScene.js — Generate all textures procedurally + init audio
import { StartScene } from './StartScene.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // "Loading..." text centered on screen
        const loadingText = this.add.text(400, 300, 'Loading...', {
            fontSize: '36px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5);
    }

    create() {
        // Initialize Web Audio API
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.game.globals = { audioCtx, collectedAnimals: [], health: 3 };

        this.generateAllTextures();
        this.createAudio();

        // Small pause then start StartScene
        this.time.delayedCall(500, () => {
            this.scene.start('StartScene');
        });
    }

    generateAllTextures() {
        // ---- player texture: 40x48 ----
        const playerG = this.make.graphics({ add: false });
        // body (round)
        playerG.fillStyle(0x4A90D9);
        playerG.fillCircle(20, 30, 16);
        // face (yellow)
        playerG.fillStyle(0xFFD700);
        playerG.fillCircle(20, 26, 11);
        // eyes
        playerG.fillStyle(0x000000);
        playerG.fillCircle(16, 23, 2.5);
        playerG.fillCircle(24, 23, 2.5);
        // smile
        playerG.lineStyle(1.5, 0x000000);
        playerG.beginPath();
        playerG.arc(20, 25, 5, 0.2, Math.PI - 0.2, false);
        playerG.strokePath();
        // hat
        playerG.fillStyle(0x8B4513);
        playerG.fillRect(8, 8, 24, 6);
        playerG.fillRect(12, 2, 16, 8);
        // boots
        playerG.fillStyle(0x5D4037);
        playerG.fillEllipse(14, 45, 8, 5);
        playerG.fillEllipse(26, 45, 8, 5);
        playerG.generateTexture('player', 40, 48);
        playerG.destroy();

        // ---- pig texture: 40x36 ----
        const pigG = this.make.graphics({ add: false });
        // body (pink oval)
        pigG.fillStyle(0xF4A7B9);
        pigG.fillEllipse(20, 22, 32, 22);
        // darker pink ears
        pigG.fillStyle(0xE0829B);
        pigG.fillEllipse(8, 10, 7, 10);
        pigG.fillEllipse(32, 10, 7, 10);
        // eyes
        pigG.fillStyle(0x000000);
        pigG.fillCircle(12, 18, 3);
        pigG.fillCircle(28, 18, 3);
        // snout
        pigG.fillStyle(0xE0829B);
        pigG.fillEllipse(20, 26, 12, 8);
        // nostrils
        pigG.fillStyle(0x000000);
        pigG.fillCircle(17, 25, 2);
        pigG.fillCircle(23, 25, 2);
        // trotters
        pigG.fillStyle(0xF4A7B9);
        pigG.fillEllipse(12, 36, 7, 4);
        pigG.fillEllipse(28, 36, 7, 4);
        pigG.generateTexture('pig', 40, 38);
        pigG.destroy();

        // ---- cow texture: 48x44 ----
        const cowG = this.make.graphics({ add: false });
        // white body
        cowG.fillStyle(0xFFFFFF);
        cowG.fillEllipse(24, 26, 34, 24);
        // black spots
        cowG.fillStyle(0x222222);
        cowG.fillCircle(14, 20, 7);
        cowG.fillCircle(32, 28, 5);
        cowG.fillCircle(20, 34, 4);
        // head (white)
        cowG.fillStyle(0xFFFFFF);
        cowG.fillEllipse(24, 12, 16, 14);
        // horns
        cowG.fillStyle(0xFFCC99);
        cowG.fillTriangle(12, 8, 16, 0, 20, 8);
        cowG.fillTriangle(28, 8, 32, 0, 36, 8);
        // eyes
        cowG.fillStyle(0x000000);
        cowG.fillCircle(18, 10, 3);
        cowG.fillCircle(30, 10, 3);
        // pink nose
        cowG.fillStyle(0xFFAAAA);
        cowG.fillEllipse(24, 17, 9, 6);
        // nostrils
        cowG.fillStyle(0x000000);
        cowG.fillCircle(21, 16, 1.5);
        cowG.fillCircle(27, 16, 1.5);
        // spots on head
        cowG.fillStyle(0x222222);
        cowG.fillCircle(18, 8, 3);
        cowG.fillEllipse(30, 10, 3, 4);
        // legs
        cowG.fillStyle(0xFFFFFF);
        cowG.fillRect(10, 38, 6, 6);
        cowG.fillRect(32, 38, 6, 6);
        cowG.generateTexture('cow', 48, 46);
        cowG.destroy();

        // ---- chicken texture: 36x40 ----
        const chickenG = this.make.graphics({ add: false });
        // yellow body
        chickenG.fillStyle(0xFFD966);
        chickenG.fillEllipse(18, 26, 26, 20);
        // wing
        chickenG.fillStyle(0xE6C05C);
        chickenG.fillEllipse(10, 26, 10, 14);
        // head
        chickenG.fillStyle(0xFFD966);
        chickenG.fillCircle(22, 14, 11);
        // comb (red)
        chickenG.fillStyle(0xFF4444);
        chickenG.fillTriangle(18, 5, 22, 0, 20, 8);
        chickenG.fillTriangle(22, 5, 26, 0, 24, 8);
        // beak (orange)
        chickenG.fillStyle(0xFF8C00);
        chickenG.fillTriangle(30, 14, 36, 16, 30, 18);
        // eyes
        chickenG.fillStyle(0x000000);
        chickenG.fillCircle(26, 12, 3);
        chickenG.fillStyle(0xFFFFFF);
        chickenG.fillCircle(27, 11, 1);
        // feet (orange)
        chickenG.fillStyle(0xFF8C00);
        chickenG.fillRect(12, 40, 4, 2);
        chickenG.fillRect(20, 40, 4, 2);
        chickenG.lineStyle(2, 0xFF8C00);
        chickenG.lineBetween(12, 42, 8, 46);
        chickenG.lineBetween(12, 42, 16, 46);
        chickenG.lineBetween(20, 42, 16, 46);
        chickenG.lineBetween(20, 42, 24, 46);
        chickenG.generateTexture('chicken', 36, 46);
        chickenG.destroy();

        // ---- sheep texture: 44x40 ----
        const sheepG = this.make.graphics({ add: false });
        // fluffy white cloud body
        sheepG.fillStyle(0xF5F5F5);
        sheepG.fillCircle(10, 28, 9);
        sheepG.fillCircle(22, 22, 10);
        sheepG.fillCircle(34, 28, 9);
        sheepG.fillCircle(22, 32, 10);
        sheepG.fillCircle(14, 36, 8);
        sheepG.fillCircle(30, 36, 8);
        // grey face
        sheepG.fillStyle(0x888888);
        sheepG.fillEllipse(22, 16, 12, 10);
        // eyes
        sheepG.fillStyle(0x000000);
        sheepG.fillCircle(17, 14, 3);
        sheepG.fillCircle(27, 14, 3);
        // eye shine
        sheepG.fillStyle(0xFFFFFF);
        sheepG.fillCircle(18, 13, 1);
        sheepG.fillCircle(28, 13, 1);
        // nose
        sheepG.fillStyle(0x666666);
        sheepG.fillEllipse(22, 21, 4, 3);
        // ears
        sheepG.fillStyle(0xAAAAAA);
        sheepG.fillEllipse(10, 14, 6, 4);
        sheepG.fillEllipse(34, 14, 6, 4);
        // legs
        sheepG.fillStyle(0x888888);
        sheepG.fillRect(12, 38, 4, 6);
        sheepG.fillRect(28, 38, 4, 6);
        sheepG.generateTexture('sheep', 44, 44);
        sheepG.destroy();

        // ---- horse texture: 48x50 ----
        const horseG = this.make.graphics({ add: false });
        // brown body
        horseG.fillStyle(0x8B5A2B);
        horseG.fillEllipse(24, 34, 30, 20);
        // neck
        horseG.fillEllipse(36, 20, 12, 18);
        // head
        horseG.fillEllipse(40, 10, 10, 14);
        // black mane
        horseG.fillStyle(0x222222);
        horseG.fillEllipse(34, 8, 5, 12);
        horseG.fillEllipse(30, 14, 4, 8);
        // tall ears
        horseG.fillStyle(0x8B5A2B);
        horseG.fillTriangle(36, 0, 40, 8, 32, 8);
        horseG.fillTriangle(44, 0, 48, 8, 40, 8);
        // white nose/snout
        horseG.fillStyle(0xFFFFFF);
        horseG.fillEllipse(44, 14, 6, 8);
        // nostril
        horseG.fillStyle(0x333333);
        horseG.fillCircle(45, 13, 1.5);
        // eyes
        horseG.fillStyle(0x000000);
        horseG.fillCircle(38, 8, 3);
        horseG.fillStyle(0xFFFFFF);
        horseG.fillCircle(39, 7, 1);
        // legs
        horseG.fillStyle(0x8B5A2B);
        horseG.fillRect(12, 46, 6, 8);
        horseG.fillRect(30, 46, 6, 8);
        // hooves
        horseG.fillStyle(0x222222);
        horseG.fillRect(12, 52, 6, 2);
        horseG.fillRect(30, 52, 6, 2);
        // white nose stripe
        horseG.fillStyle(0xFFFFFF);
        horseG.fillEllipse(44, 12, 4, 5);
        horseG.generateTexture('horse', 48, 54);
        horseG.destroy();

        // ---- grass_tile: 64x64 ----
        const grassG = this.make.graphics({ add: false });
        grassG.fillStyle(0x5DBB3F);
        grassG.fillRect(0, 0, 64, 64);
        // subtle texture (darker grass blades)
        grassG.fillStyle(0x4CAF50);
        for (let i = 0; i < 12; i++) {
            const x = Math.random() * 60 + 2;
            const y = Math.random() * 60 + 2;
            grassG.fillRect(x, y, 2, 4);
        }
        // light highlights
        grassG.fillStyle(0x7ED47F);
        for (let i = 0; i < 8; i++) {
            const x = Math.random() * 60 + 2;
            const y = Math.random() * 60 + 2;
            grassG.fillRect(x, y, 2, 3);
        }
        grassG.generateTexture('grass_tile', 64, 64);
        grassG.destroy();

        // ---- fence_tile: 64x64 ----
        const fenceG = this.make.graphics({ add: false });
        // wood posts
        fenceG.fillStyle(0x8B4513);
        fenceG.fillRect(4, 8, 10, 48);
        fenceG.fillRect(28, 8, 10, 48);
        fenceG.fillRect(52, 8, 10, 48);
        // horizontal rails
        fenceG.fillStyle(0xA0522D);
        fenceG.fillRect(0, 14, 64, 6);
        fenceG.fillRect(0, 38, 64, 6);
        // wood grain lines
        fenceG.lineStyle(1, 0x6B3510);
        fenceG.lineBetween(9, 12, 9, 54);
        fenceG.lineBetween(33, 12, 33, 54);
        fenceG.lineBetween(57, 12, 57, 54);
        grassG.generateTexture('fence_tile', 64, 64);
        fenceG.destroy();

        // ---- pond_tile: 64x64 ----
        const pondG = this.make.graphics({ add: false });
        pondG.fillStyle(0x4FC3F7);
        pondG.fillRect(0, 0, 64, 64);
        // darker ring
        pondG.fillStyle(0x29B6F6);
        pondG.fillRect(4, 4, 56, 56);
        // center lighter
        pondG.fillStyle(0x81D4FA);
        pondG.fillRect(10, 10, 44, 44);
        // sparkle highlights
        pondG.fillStyle(0xE1F5FE);
        pondG.fillCircle(20, 20, 4);
        pondG.fillCircle(44, 38, 3);
        pondG.fillCircle(32, 52, 3);
        pondG.fillCircle(50, 16, 2);
        // ripples
        pondG.lineStyle(1, 0xB3E5FC);
        pondG.strokeCircle(32, 32, 12);
        pondG.strokeCircle(32, 32, 20);
        pondG.generateTexture('pond_tile', 64, 64);
        pondG.destroy();

        // ---- barn_tile: 64x64 ----
        const barnG = this.make.graphics({ add: false });
        // red barn body
        barnG.fillStyle(0xC62828);
        barnG.fillRect(2, 28, 60, 34);
        // roof (darker red)
        barnG.fillStyle(0x8B1A1A);
        barnG.fillTriangle(32, 2, 0, 28, 64, 28);
        // white trim / door
        barnG.fillStyle(0xFFFFFF);
        barnG.fillRect(24, 40, 16, 22);
        // X on door
        barnG.lineStyle(2, 0x8B1A1A);
        barnG.lineBetween(26, 42, 38, 60);
        barnG.lineBetween(38, 42, 26, 60);
        // window
        barnG.fillStyle(0xFFFFFF);
        barnG.fillRect(8, 36, 10, 10);
        barnG.fillRect(46, 36, 10, 10);
        barnG.fillStyle(0x90CAF9);
        barnG.fillRect(9, 37, 8, 8);
        barnG.fillRect(47, 37, 8, 8);
        // white base
        barnG.fillStyle(0xFFFFFF);
        barnG.fillRect(0, 60, 64, 4);
        barnG.generateTexture('barn_tile', 64, 64);
        barnG.destroy();

        // ---- dirt_tile: 64x64 ----
        const dirtG = this.make.graphics({ add: false });
        dirtG.fillStyle(0xC9A66B);
        dirtG.fillRect(0, 0, 64, 64);
        // darker dots for texture
        dirtG.fillStyle(0xA8875A);
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * 58 + 3;
            const y = Math.random() * 58 + 3;
            dirtG.fillCircle(x, y, 2);
        }
        // lighter specs
        dirtG.fillStyle(0xDEB887);
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * 58 + 3;
            const y = Math.random() * 58 + 3;
            dirtG.fillCircle(x, y, 1.5);
        }
        dirtG.generateTexture('dirt_tile', 64, 64);
        dirtG.destroy();

        // ---- heart_full: 32x32 ----
        const heartFullG = this.make.graphics({ add: false });
        heartFullG.fillStyle(0xFF1744);
        heartFullG.beginPath();
        heartFullG.moveTo(16, 28);
        heartFullG.lineTo(4, 16);
        heartFullG.lineTo(4, 10);
        heartFullG.bezierCurveTo(4, 4, 10, 4, 14, 8);
        heartFullG.lineTo(16, 10);
        heartFullG.lineTo(18, 8);
        heartFullG.bezierCurveTo(22, 4, 28, 4, 28, 10);
        heartFullG.lineTo(28, 16);
        heartFullG.lineTo(16, 28);
        heartFullG.closePath();
        heartFullG.fillPath();
        // highlight
        heartFullG.fillStyle(0xFF6B6B);
        heartFullG.fillCircle(10, 12, 3);
        heartFullG.generateTexture('heart_full', 32, 32);
        heartFullG.destroy();

        // ---- heart_empty: 32x32 ----
        const heartEmptyG = this.make.graphics({ add: false });
        heartEmptyG.lineStyle(2, 0x888888);
        heartEmptyG.beginPath();
        heartEmptyG.moveTo(16, 28);
        heartEmptyG.lineTo(4, 16);
        heartEmptyG.lineTo(4, 10);
        heartEmptyG.bezierCurveTo(4, 4, 10, 4, 14, 8);
        heartEmptyG.lineTo(16, 10);
        heartEmptyG.lineTo(18, 8);
        heartEmptyG.bezierCurveTo(22, 4, 28, 4, 28, 10);
        heartEmptyG.lineTo(28, 16);
        heartEmptyG.lineTo(16, 28);
        heartEmptyG.closePath();
        heartEmptyG.strokePath();
        heartEmptyG.generateTexture('heart_empty', 32, 32);
        heartEmptyG.destroy();

        // ---- star: 32x32 ----
        const starG = this.make.graphics({ add: false });
        starG.fillStyle(0xFFD700);
        starG.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 144 - 90) * Math.PI / 180;
            const x = 16 + 14 * Math.cos(angle);
            const y = 16 + 14 * Math.sin(angle);
            if (i === 0) starG.moveTo(x, y);
            else starG.lineTo(x, y);
        }
        starG.closePath();
        starG.fillPath();
        // inner highlight
        starG.fillStyle(0xFFEB3B);
        starG.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 144 - 90) * Math.PI / 180;
            const x = 16 + 7 * Math.cos(angle);
            const y = 16 + 7 * Math.sin(angle);
            if (i === 0) starG.moveTo(x, y);
            else starG.lineTo(x, y);
        }
        starG.closePath();
        starG.fillPath();
        starG.generateTexture('star', 32, 32);
        starG.destroy();

        // ---- heart_icon: 32x32 ----
        const heartIconG = this.make.graphics({ add: false });
        heartIconG.fillStyle(0xFF4081);
        heartIconG.beginPath();
        heartIconG.moveTo(16, 28);
        heartIconG.lineTo(4, 16);
        heartIconG.lineTo(4, 10);
        heartIconG.bezierCurveTo(4, 4, 10, 4, 14, 8);
        heartIconG.lineTo(16, 10);
        heartIconG.lineTo(18, 8);
        heartIconG.bezierCurveTo(22, 4, 28, 4, 28, 10);
        heartIconG.lineTo(28, 16);
        heartIconG.lineTo(16, 28);
        heartIconG.closePath();
        heartIconG.fillPath();
        heartIconG.generateTexture('heart_icon', 32, 32);
        heartIconG.destroy();

        // ---- animal_icons sprite sheet: 80x16 (5 animals, 16px each) ----
        const iconsG = this.make.graphics({ add: false });
        iconsG.fillStyle(0xFFCC00);
        iconsG.fillRect(0, 0, 80, 16);
        iconsG.generateTexture('animal_icons', 80, 16);
        iconsG.destroy();
    }

    createAudio() {
        const ctx = this.game.globals.audioCtx;
        this.game.globals.bgMusic = ctx;
        this.game.globals.sfxCollect = ctx;
        this.game.globals.sfxClick = ctx;
        this.game.globals.sfxSplash = ctx;
        this.game.globals.sfxFail = ctx;
    }
}