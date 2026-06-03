// StartScene.js — Title screen with cow mascot and play button
import { GameScene } from './GameScene.js';

export class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }

    create() {
        const W = 800;
        const H = 600;

        // Dark blue background
        this.cameras.main.setBackgroundColor('#1a237e');

        // Draw scattered stars
        this.drawStars();

        // Floating particles (yellow, pink, green circles drifting up)
        this.createFloatingParticles();

        // Large title "FARM FRIENDS"
        const titleShadow = this.add.text(W / 2, 140, 'FARM FRIENDS', {
            fontSize: '72px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#000000'
        }).setOrigin(0.5).setAlpha(0.3);

        const title = this.add.text(W / 2, 136, 'FARM FRIENDS', {
            fontSize: '72px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#FFD700'
        }).setOrigin(0.5).setStroke('#8B4513', 6);

        // Subtitle
        this.add.text(W / 2, 205, 'Collect all the animals!', {
            fontSize: '28px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Cow mascot on the left
        this.cowMascot = this.add.image(160, 340, 'cow').setScale(2.5).setOrigin(0.5);

        // Gentle bob animation for cow
        this.cowBaseY = 340;
        this.tweens.add({
            targets: this.cowMascot,
            y: this.cowBaseY - 15,
            duration: 1400,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // PLAY button
        const btnX = W / 2;
        const btnY = 470;

        // Button background (rounded rect shape via graphics)
        this.playBtnBg = this.add.graphics();
        this.drawPlayButton(btnX, btnY, false);

        this.playBtnText = this.add.text(btnX, btnY, 'PLAY', {
            fontSize: '48px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Make button interactive
        const hitArea = this.add.zone(btnX, btnY, 220, 90).setInteractive({ useHandCursor: true });
        hitArea.on('pointerover', () => {
            this.drawPlayButton(btnX, btnY, true);
            this.playBtnText.setScale(1.1);
            this.playSound();
        });
        hitArea.on('pointerout', () => {
            this.drawPlayButton(btnX, btnY, false);
            this.playBtnText.setScale(1);
        });
        hitArea.on('pointerdown', () => {
            this.playSound();
            this.startGame();
        });

        this.playBtnText.setDepth(1);
    }

    drawPlayButton(x, y, hover) {
        this.playBtnBg.clear();
        const fillColor = hover ? 0x66BB6A : 0x4CAF50;
        const scale = hover ? 1.05 : 1.0;
        const w = 220 * scale;
        const h = 90 * scale;

        this.playBtnBg.fillStyle(fillColor, 1);
        this.playBtnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 20);
        this.playBtnBg.lineStyle(3, 0x2E7D32, 1);
        this.playBtnBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 20);
    }

    drawStars() {
        const g = this.add.graphics();
        g.fillStyle(0xFFFFFF);
        for (let i = 0; i < 80; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 600;
            const r = Math.random() * 2 + 0.5;
            g.fillCircle(x, y, r);
        }
        // Varying alpha stars
        g.fillStyle(0xFFFFFF, 0.6);
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 600;
            g.fillCircle(x, y, 1.5);
        }
    }

    createFloatingParticles() {
        const colors = [0xFFD700, 0xFF69B4, 0x90EE90, 0x87CEEB, 0xFFA07A];
        this.particlePool = [];
        for (let i = 0; i < 20; i++) {
            const c = colors[Math.floor(Math.random() * colors.length)];
            const g = this.add.graphics();
            g.fillStyle(c, 0.8);
            g.fillCircle(0, 0, Math.random() * 4 + 2);
            g.x = Math.random() * 800;
            g.y = Math.random() * 600 + 600;
            this.particlePool.push(g);

            // Drift up slowly with some sway
            this.tweens.add({
                targets: g,
                y: g.y - 700 - Math.random() * 200,
                x: g.x + (Math.random() - 0.5) * 100,
                duration: 4000 + Math.random() * 3000,
                ease: 'Sine.easeIn',
                onComplete: () => {
                    g.y = 620 + Math.random() * 100;
                    g.x = Math.random() * 800;
                    this.tweens.add({
                        targets: g,
                        y: g.y - 700 - Math.random() * 200,
                        x: g.x + (Math.random() - 0.5) * 100,
                        duration: 4000 + Math.random() * 3000,
                        ease: 'Sine.easeIn',
                        onComplete: () => this.resetParticle(g)
                    });
                }
            });
        }
    }

    resetParticle(particle) {
        if (!particle || !particle.scene) return;
        particle.y = 620 + Math.random() * 100;
        particle.x = Math.random() * 800;
    }

    playSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.15);
        } catch (e) { /* ignore */ }
    }

    startGame() {
        // Fade transition
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0);
        overlay.fillRect(0, 0, 800, 600);
        overlay.setAlpha(0);

        this.tweens.add({
            targets: [this.cowMascot, this.playBtnBg, this.playBtnText],
            alpha: 0,
            duration: 300,
            onComplete: () => {
                this.scene.start('GameScene');
            }
        });
    }
}