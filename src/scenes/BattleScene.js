// BattleScene.js — Pokémon-style encounter with befriend/splash options
export class BattleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BattleScene' });
    }

    init(data) {
        this.animalType = data.animalType || 'pig';
        this.animalSpriteRef = data.animalSprite;
    }

    create() {
        const W = 800;
        const H = 600;

        // Dark blue background
        this.cameras.main.setBackgroundColor('#1a1a2e');

        // Stars in background
        this.drawStars();

        // Title bar showing animal name
        const nameBar = this.add.graphics();
        nameBar.fillStyle(0x2E7D32, 1);
        nameBar.fillRoundedRect(W / 2 - 120, 30, 240, 50, 12);
        nameBar.setDepth(1);

        const animalName = this.animalType.charAt(0).toUpperCase() + this.animalType.slice(1);
        this.add.text(W / 2, 55, 'Wild ' + animalName + '!', {
            fontSize: '28px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(2);

        // Wild animal on the right
        this.wildAnimal = this.add.image(W - 180, 220, this.animalType).setScale(3).setDepth(2);
        this.wildAnimal.setAlpha(0);
        this.wildAnimal.setScale(0.1);
        this.tweens.add({
            targets: this.wildAnimal,
            alpha: 1,
            scale: 3,
            duration: 600,
            ease: 'Back.easeOut'
        });

        // Player's animal (or "?" if none)
        const collected = this.game.globals.collectedAnimals || [];
        const hasFriend = collected.length > 0;
        const friendType = hasFriend ? collected[collected.length - 1] : null;

        if (hasFriend) {
            this.playerAnimal = this.add.image(180, 220, friendType).setScale(3).setDepth(2);
            this.playerAnimal.setAlpha(0);
            this.playerAnimal.setScale(0.1);
            this.tweens.add({
                targets: this.playerAnimal,
                alpha: 1,
                scale: 3,
                duration: 600,
                ease: 'Back.easeOut',
                delay: 200
            });
        } else {
            // Draw a "?" placeholder
            const placeholder = this.add.graphics();
            placeholder.fillStyle(0x555555, 1);
            placeholder.fillCircle(180, 220, 40);
            placeholder.setDepth(2);
            placeholder.setAlpha(0);
            this.add.text(180, 220, '?', {
                fontSize: '48px',
                fontFamily: 'Arial',
                color: '#ffffff'
            }).setOrigin(0.5).setDepth(3).setAlpha(0);

            this.tweens.add({
                targets: placeholder,
                alpha: 1,
                duration: 600,
                delay: 200
            });
            this.add.text(180, 220, '?', {
                fontSize: '48px',
                fontFamily: 'Arial',
                color: '#ffffff'
            }).setOrigin(0.5).setDepth(3).setAlpha(0).setAlpha(1);
        }

        // "VS" text
        this.add.text(W / 2, 240, 'VS', {
            fontSize: '36px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#FFD700'
        }).setOrigin(0.5).setDepth(2).setAlpha(0);

        // Two action buttons
        this.createButtons();

        // Background particles
        this.createBgParticles();
    }

    drawStars() {
        const g = this.add.graphics();
        g.fillStyle(0xFFFFFF);
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 600;
            const r = Math.random() * 1.5 + 0.5;
            g.fillCircle(x, y, r);
        }
        g.setDepth(0);
    }

    createBgParticles() {
        const colors = [0xFFD700, 0x87CEEB, 0xFF69B4];
        for (let i = 0; i < 15; i++) {
            const c = colors[Math.floor(Math.random() * colors.length)];
            const g = this.add.graphics();
            g.fillStyle(c, 0.5);
            g.fillCircle(0, 0, Math.random() * 3 + 1);
            g.x = Math.random() * 800;
            g.y = Math.random() * 600;
            g.setDepth(0.5);

            this.tweens.add({
                targets: g,
                y: g.y - 50 - Math.random() * 50,
                x: g.x + (Math.random() - 0.5) * 30,
                alpha: { from: 0.5, to: 0 },
                duration: 1500 + Math.random() * 1000,
                repeat: -1,
                onComplete: () => {
                    g.y = Math.random() * 600;
                    g.x = Math.random() * 800;
                    g.alpha = 0.5;
                }
            });
        }
    }

    createButtons() {
        const BTN_W = 160;
        const BTN_H = 90;
        const btnY = 450;
        const leftX = 200;
        const rightX = 600;

        // --- BEFRIEND button ---
        this.befriendBtnBg = this.add.graphics().setDepth(3);
        this.drawButton(this.befriendBtnBg, leftX, btnY, BTN_W, BTN_H, 0x4CAF50, false);

        // Heart icon on button
        const heartG = this.add.graphics().setDepth(4);
        heartG.fillStyle(0xFF1744);
        heartG.beginPath();
        heartG.moveTo(leftX, btnY - 8);
        heartG.lineTo(leftX - 10, btnY - 20);
        heartG.lineTo(leftX - 10, btnY - 26);
        heartG.bezierCurveTo(leftX - 10, btnY - 32, leftX - 4, btnY - 32, leftX, btnY - 28);
        heartG.lineTo(leftX + 4, btnY - 28);
        heartG.bezierCurveTo(leftX + 8, btnY - 32, leftX + 14, btnY - 32, leftX + 14, btnY - 26);
        heartG.lineTo(leftX + 14, btnY - 20);
        heartG.lineTo(leftX, btnY - 8);
        heartG.closePath();
        heartG.fillPath();

        this.add.text(leftX, btnY, 'BEFRIEND', {
            fontSize: '24px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(5);

        const befriendHit = this.add.zone(leftX, btnY, BTN_W, BTN_H).setInteractive({ useHandCursor: true }).setDepth(3);
        befriendHit.on('pointerover', () => {
            this.drawButton(this.befriendBtnBg, leftX, btnY, BTN_W, BTN_H, 0x66BB6A, false);
            this.tweens.add({ targets: this.befriendBtnBg, scaleX: 1.05, scaleY: 1.05, duration: 100 });
            this.playClickSound();
        });
        befriendHit.on('pointerout', () => {
            this.drawButton(this.befriendBtnBg, leftX, btnY, BTN_W, BTN_H, 0x4CAF50, false);
            this.tweens.add({ targets: this.befriendBtnBg, scaleX: 1, scaleY: 1, duration: 100 });
        });
        befriendHit.on('pointerdown', () => this.onBefriend());

        // --- SPLASH button ---
        this.splashBtnBg = this.add.graphics().setDepth(3);
        this.drawButton(this.splashBtnBg, rightX, btnY, BTN_W, BTN_H, 0x2196F3, false);

        // Water drop icon
        const dropG = this.add.graphics().setDepth(4);
        dropG.fillStyle(0x4FC3F7);
        dropG.beginPath();
        dropG.moveTo(rightX, btnY - 18);
        dropG.bezierCurveTo(rightX - 14, btnY - 4, rightX - 14, btnY + 8, rightX, btnY + 16);
        dropG.bezierCurveTo(rightX + 14, btnY + 8, rightX + 14, btnY - 4, rightX, btnY - 18);
        dropG.closePath();
        dropG.fillPath();

        this.add.text(rightX, btnY, 'SPLASH!', {
            fontSize: '28px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(5);

        const splashHit = this.add.zone(rightX, btnY, BTN_W, BTN_H).setInteractive({ useHandCursor: true }).setDepth(3);
        splashHit.on('pointerover', () => {
            this.drawButton(this.splashBtnBg, rightX, btnY, BTN_W, BTN_H, 0x42A5F5, false);
            this.tweens.add({ targets: this.splashBtnBg, scaleX: 1.05, scaleY: 1.05, duration: 100 });
            this.playClickSound();
        });
        splashHit.on('pointerout', () => {
            this.drawButton(this.splashBtnBg, rightX, btnY, BTN_W, BTN_H, 0x2196F3, false);
            this.tweens.add({ targets: this.splashBtnBg, scaleX: 1, scaleY: 1, duration: 100 });
        });
        splashHit.on('pointerdown', () => this.onSplash());
    }

    drawButton(graphics, x, y, w, h, color, filled) {
        graphics.clear();
        graphics.fillStyle(color, 1);
        graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);
        graphics.lineStyle(3, 0xFFFFFF, 0.4);
        graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 16);
    }

    onBefriend() {
        this.disableButtons();
        const success = Math.random() < 0.7;

        if (success) {
            this.onBefriendSuccess();
        } else {
            this.onBefriendFail();
        }
    }

    onSplash() {
        this.disableButtons();
        this.playSplashSound();

        // Splash animation on wild animal
        this.tweens.add({
            targets: this.wildAnimal,
            scaleX: 1.3,
            scaleY: 0.7,
            duration: 200,
            yoyo: true,
            ease: 'Quad.easeOut',
            onComplete: () => {
                const success = Math.random() < 0.3;
                if (success) {
                    // After splash, animal is weakened - befriend chance increases
                    this.wildAnimal.setTint(0x88CCFF);
                    this.time.delayedCall(300, () => this.onSplashSuccess());
                } else {
                    this.time.delayedCall(300, () => this.onSplashFail());
                }
            }
        });

        // Water splash particles
        this.createSplashParticles();
    }

    createSplashParticles() {
        for (let i = 0; i < 20; i++) {
            const g = this.add.graphics();
            g.fillStyle(0x4FC3F7, 0.8);
            g.fillCircle(0, 0, Math.random() * 5 + 2);
            g.x = this.wildAnimal.x + (Math.random() - 0.5) * 80;
            g.y = this.wildAnimal.y + (Math.random() - 0.5) * 80;
            g.setDepth(5);

            this.tweens.add({
                targets: g,
                x: g.x + (Math.random() - 0.5) * 150,
                y: g.y - 80 - Math.random() * 60,
                alpha: 0,
                duration: 500 + Math.random() * 400,
                ease: 'Quad.easeOut',
                onComplete: () => g.destroy()
            });
        }
    }

    onSplashSuccess() {
        // After splash, attempt befriend with higher chance
        this.showMessage('It worked! Try to befriend!', 0x4FC3F7);
        this.time.delayedCall(1200, () => {
            const roll = Math.random();
            if (roll < 0.65) {
                this.onBefriendSuccess();
            } else {
                this.onBefriendFail();
            }
        });
    }

    onSplashFail() {
        this.showMessage('Splash missed!', 0x888888);
        this.playFailSound();
        this.time.delayedCall(1200, () => this.returnToWorld(false));
    }

    onBefriendSuccess() {
        this.playCollectSound();

        // Star burst animation
        this.createStarBurst(this.wildAnimal.x, this.wildAnimal.y);

        // Flash screen white briefly
        const flash = this.add.graphics();
        flash.fillStyle(0xFFFFFF, 0.8);
        flash.fillRect(0, 0, 800, 600);
        flash.setDepth(10);
        flash.setAlpha(0);
        this.tweens.add({
            targets: flash,
            alpha: 1,
            duration: 100,
            yoyo: true,
            onComplete: () => flash.destroy()
        });

        // Wild animal flies toward player
        this.tweens.add({
            targets: this.wildAnimal,
            x: 180,
            y: 220,
            scale: 1,
            duration: 800,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                this.showMessage('Friendship!', 0xFFD700);
                this.time.delayedCall(1000, () => this.returnToWorld(true));
            }
        });
    }

    onBefriendFail() {
        this.playFailSound();
        this.showMessage('Aw, it ran away!', 0xFF6666);
        this.tweens.add({
            targets: this.wildAnimal,
            alpha: 0,
            y: this.wildAnimal.y - 50,
            duration: 600,
            onComplete: () => {
                this.time.delayedCall(600, () => this.returnToWorld(false));
            }
        });
    }

    createStarBurst(x, y) {
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const dist = 80 + Math.random() * 60;
            const g = this.add.graphics();
            g.fillStyle(0xFFD700, 0.9);
            g.fillCircle(0, 0, Math.random() * 5 + 3);
            g.x = x;
            g.y = y;
            g.setDepth(6);

            this.tweens.add({
                targets: g,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scale: 0,
                duration: 700,
                ease: 'Quad.easeOut',
                onComplete: () => g.destroy()
            });
        }
    }

    showMessage(text, color) {
        const bg = this.add.graphics().setDepth(8);
        bg.fillStyle(0x000000, 0.6);
        bg.fillRoundedRect(400 - 200, 320, 400, 70, 16);
        bg.fillStyle(color, 1);
        bg.fillRoundedRect(400 - 195, 325, 390, 60, 12);

        const msg = this.add.text(400, 355, text, {
            fontSize: '32px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(9);

        msg.setAlpha(0);
        this.tweens.add({
            targets: msg,
            alpha: 1,
            duration: 200
        });
    }

    disableButtons() {
        // Just let them sit, no more clicks
    }

    returnToWorld(won) {
        // Fade transition
        const fade = this.add.graphics();
        fade.fillStyle(0x000000, 0);
        fade.fillRect(0, 0, 800, 600);
        fade.setAlpha(0);
        fade.setDepth(20);
        fade.setScrollFactor(0);

        this.tweens.add({
            targets: fade,
            alpha: 1,
            duration: 400,
            onComplete: () => {
                this.scene.stop('GameScene');
                this.scene.resume('GameScene');
                // Notify GameScene of result
                const gameScene = this.scene.get('GameScene');
                if (gameScene) {
                    gameScene.resumeFromBattle(won, this.animalType);
                }
                this.scene.stop('BattleScene');
            }
        });
    }

    playClickSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = 600;
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.08);
        } catch (e) { /* ignore */ }
    }

    playSplashSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const bufferSize = ctx.sampleRate * 0.3;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
            }
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.3);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            source.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            source.start(ctx.currentTime);
        } catch (e) { /* ignore */ }
    }

    playCollectSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
                gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.1 + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.2);
                osc.start(ctx.currentTime + i * 0.1);
                osc.stop(ctx.currentTime + i * 0.1 + 0.22);
            });
        } catch (e) { /* ignore */ }
    }

    playFailSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const notes = [392, 294];
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sawtooth';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.25);
                gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.25 + 0.05);
                gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.25 + 0.22);
                osc.start(ctx.currentTime + i * 0.25);
                osc.stop(ctx.currentTime + i * 0.25 + 0.25);
            });
        } catch (e) { /* ignore */ }
    }
}