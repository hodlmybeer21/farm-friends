// UIScene.js — HUD overlay: hearts and stars, win screen
export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create(data) {
        this.hearts = [];
        this.stars = [];

        // Semi-transparent top bar for HUD
        this.hudBar = this.add.graphics().setScrollFactor(0).setDepth(100);
        this.hudBar.fillStyle(0x000000, 0.25);
        this.hudBar.fillRect(0, 0, 800, 56);

        // Hearts
        this.drawHearts();

        // Stars
        this.drawStars();

        // Win screen
        if (data && data.showWin) {
            this.time.delayedCall(300, () => this.showWinScreen());
        }

        // Update loop to keep HUD in sync
        this.updateInterval = this.time.addEvent({
            delay: 200,
            callback: this.syncHUD,
            callbackScope: this,
            loop: true
        });
    }

    drawHearts() {
        // Clear old hearts
        this.hearts.forEach(h => h.destroy());
        this.hearts = [];

        const health = this.game.globals.health || 3;
        for (let i = 0; i < 3; i++) {
            const heart = this.add.image(20 + i * 40, 28, i < health ? 'heart_full' : 'heart_empty')
                .setScrollFactor(0)
                .setDepth(110)
                .setScale(0.9);
            this.hearts.push(heart);
        }
    }

    drawStars() {
        // Clear old stars
        this.stars.forEach(s => s.destroy());
        this.stars = [];

        const collected = this.game.globals.collectedAnimals || [];
        for (let i = 0; i < 5; i++) {
            const star = this.add.image(800 - 30 - i * 38, 28, i < collected.length ? 'star' : 'heart_empty')
                .setScrollFactor(0)
                .setDepth(110)
                .setScale(0.85);
            this.stars.push(star);
        }
    }

    syncHUD() {
        // Re-draw to reflect current state
        this.drawHearts();
        this.drawStars();
    }

    showWinScreen() {
        // Semi-transparent dark overlay
        const overlay = this.add.graphics().setScrollFactor(0).setDepth(200);
        overlay.fillStyle(0x000000, 0.7);
        overlay.fillRect(0, 0, 800, 600);

        // "YOU WIN!" text
        const titleText = this.add.text(400, 220, 'YOU WIN!', {
            fontSize: '80px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#FFD700'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(210);
        titleText.setStroke('#8B4513', 8);

        // "+1 friend!" message
        const subText = this.add.text(400, 310, 'All animals are your friends!', {
            fontSize: '32px',
            fontFamily: 'Patrick Hand, Arial',
            color: '#ffffff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(210);

        // Confetti particles
        this.createConfetti();

        // Pulsing title
        this.tweens.add({
            targets: titleText,
            scale: 1.1,
            duration: 600,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });
    }

    createConfetti() {
        const colors = [0xFF4444, 0x44FF44, 0x4444FF, 0xFFFF44, 0xFF44FF, 0x44FFFF, 0xFFA500];
        for (let i = 0; i < 60; i++) {
            const c = colors[Math.floor(Math.random() * colors.length)];
            const g = this.add.graphics().setScrollFactor(0).setDepth(205);
            g.fillStyle(c, 0.9);
            const size = Math.random() * 8 + 4;
            g.fillCircle(0, 0, size);
            g.x = Math.random() * 800;
            g.y = -Math.random() * 100;

            const targetY = 620 + Math.random() * 100;
            const driftX = (Math.random() - 0.5) * 200;

            this.tweens.add({
                targets: g,
                y: targetY,
                x: g.x + driftX,
                rotation: Math.random() * Math.PI * 4,
                duration: 2500 + Math.random() * 2000,
                ease: 'Quad.easeIn',
                delay: Math.random() * 2000,
                onComplete: () => {
                    g.y = -Math.random() * 50;
                    g.x = Math.random() * 800;
                }
            });
        }
    }
}