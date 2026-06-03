// GameScene.js — Main world with tilemap, player, animals, HUD
export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.playerSpeed = 200;
        this.cursors = null;
        this.wasd = null;
        this.isMoving = false;
        this.encounterCooldown = false;
    }

    create() {
        // World dimensions: 20x15 tiles, each 64x64
        this.worldWidth = 20 * 64;
        this.worldHeight = 15 * 64;

        this.buildTilemap();

        // Player
        this.player = this.physics.add.sprite(10 * 64 + 32, 7 * 64 + 32, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(30, 40);
        this.player.body.setOffset(5, 8);

        // Camera follows player
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

        // Input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });

        this.buildColliders();

        // Animals
        this.animals = [];
        this.placeAnimals();

        // HUD (drawn in UIScene but we track state here)
        this.game.globals.collectedAnimals = this.game.globals.collectedAnimals || [];
        this.game.globals.health = this.game.globals.health || 3;

        // Background music
        this.playBgMusic();
    }

    buildTilemap() {
        // Grid: 0=grass, 1=pond, 2=barn, 3=fence, 4=dirt
        const layout = [];
        for (let row = 0; row < 15; row++) {
            const r = [];
            for (let col = 0; col < 20; col++) {
                r.push('grass');
            }
            layout.push(r);
        }

        // Pond tiles: rows 2-3, cols 7-8
        for (let r = 2; r <= 3; r++) {
            for (let c = 7; c <= 8; c++) {
                layout[r][c] = 'pond';
            }
        }

        // Barn tiles: rows 6-7, cols 2-5
        for (let r = 6; r <= 7; r++) {
            for (let c = 2; c <= 5; c++) {
                layout[r][c] = 'barn';
            }
        }

        // Fence boundary: row 9 and row 10, col 0 and col 19
        for (let c = 0; c < 20; c++) {
            layout[9][c] = 'fence';
            layout[10][c] = 'fence';
        }
        // Also make col 0 and 19 a fence boundary (vertical)
        // (already covered above)

        this.tilemapGraphics = this.add.graphics();
        for (let row = 0; row < 15; row++) {
            for (let col = 0; col < 20; col++) {
                const tileKey = layout[row][col];
                const x = col * 64;
                const y = row * 64;

                if (tileKey === 'grass') {
                    this.tilemapGraphics.fillStyle(0x5DBB3F);
                    this.tilemapGraphics.fillRect(x, y, 64, 64);
                    this.tilemapGraphics.fillStyle(0x4CAF50);
                    this.tilemapGraphics.fillRect(x + 5, y + 5, 2, 4);
                    this.tilemapGraphics.fillRect(x + 20, y + 30, 2, 4);
                    this.tilemapGraphics.fillRect(x + 45, y + 10, 2, 4);
                    this.tilemapGraphics.fillStyle(0x7ED47F);
                    this.tilemapGraphics.fillRect(x + 30, y + 40, 2, 3);
                    this.tilemapGraphics.fillRect(x + 10, y + 20, 2, 3);
                } else if (tileKey === 'pond') {
                    this.tilemapGraphics.fillStyle(0x4FC3F7);
                    this.tilemapGraphics.fillRect(x, y, 64, 64);
                    this.tilemapGraphics.fillStyle(0x29B6F6);
                    this.tilemapGraphics.fillRect(x + 4, y + 4, 56, 56);
                    this.tilemapGraphics.fillStyle(0x81D4FA);
                    this.tilemapGraphics.fillRect(x + 10, y + 10, 44, 44);
                    this.tilemapGraphics.fillStyle(0xE1F5FE);
                    this.tilemapGraphics.fillCircle(x + 20, y + 20, 4);
                    this.tilemapGraphics.fillCircle(x + 44, y + 38, 3);
                    this.tilemapGraphics.fillCircle(x + 32, y + 52, 3);
                    this.tilemapGraphics.lineStyle(1, 0xB3E5FC);
                    this.tilemapGraphics.strokeCircle(x + 32, y + 32, 12);
                    this.tilemapGraphics.strokeCircle(x + 32, y + 32, 20);
                } else if (tileKey === 'barn') {
                    this.tilemapGraphics.fillStyle(0xC62828);
                    this.tilemapGraphics.fillRect(x, y, 64, 64);
                    this.tilemapGraphics.fillStyle(0x8B1A1A);
                    this.tilemapGraphics.fillTriangle(x + 32, y + 2, x, y + 30, x + 64, y + 30);
                    this.tilemapGraphics.fillStyle(0xFFFFFF);
                    this.tilemapGraphics.fillRect(x + 24, y + 40, 16, 22);
                    this.tilemapGraphics.lineStyle(2, 0x8B1A1A);
                    this.tilemapGraphics.lineBetween(x + 26, y + 42, x + 38, y + 60);
                    this.tilemapGraphics.lineBetween(x + 38, y + 42, x + 26, y + 60);
                    this.tilemapGraphics.fillStyle(0xFFFFFF);
                    this.tilemapGraphics.fillRect(x + 8, y + 36, 10, 10);
                    this.tilemapGraphics.fillRect(x + 46, y + 36, 10, 10);
                    this.tilemapGraphics.fillStyle(0x90CAF9);
                    this.tilemapGraphics.fillRect(x + 9, y + 37, 8, 8);
                    this.tilemapGraphics.fillRect(x + 47, y + 37, 8, 8);
                    this.tilemapGraphics.fillStyle(0xFFFFFF);
                    this.tilemapGraphics.fillRect(x, y + 60, 64, 4);
                } else if (tileKey === 'fence') {
                    this.tilemapGraphics.fillStyle(0x5DBB3F);
                    this.tilemapGraphics.fillRect(x, y, 64, 64);
                    this.tilemapGraphics.fillStyle(0x8B4513);
                    this.tilemapGraphics.fillRect(x + 4, y + 8, 10, 48);
                    this.tilemapGraphics.fillRect(x + 28, y + 8, 10, 48);
                    this.tilemapGraphics.fillRect(x + 52, y + 8, 10, 48);
                    this.tilemapGraphics.fillStyle(0xA0522D);
                    this.tilemapGraphics.fillRect(x, y + 14, 64, 6);
                    this.tilemapGraphics.fillRect(x, y + 38, 64, 6);
                    this.tilemapGraphics.lineStyle(1, 0x6B3510);
                    this.tilemapGraphics.lineBetween(x + 9, y + 12, x + 9, y + 54);
                    this.tilemapGraphics.lineBetween(x + 33, y + 12, x + 33, y + 54);
                    this.tilemapGraphics.lineBetween(x + 57, y + 12, x + 57, y + 54);
                }
            }
        }

        // Save collision map
        this.collisionMap = layout;

        // Build collision tiles group
        this.wallsGroup = this.physics.add.staticGroup();
        for (let row = 0; row < 15; row++) {
            for (let col = 0; col < 20; col++) {
                const tileKey = layout[row][col];
                if (tileKey === 'barn' || tileKey === 'pond' || tileKey === 'fence') {
                    const bx = col * 64;
                    const by = row * 64;
                    const wall = this.add.rectangle(bx + 32, by + 32, 64, 64);
                    this.physics.add.existing(wall, true);
                    this.wallsGroup.add(wall);
                }
            }
        }
    }

    buildColliders() {
        this.physics.add.collider(this.player, this.wallsGroup);
    }

    placeAnimals() {
        const animalData = [
            { type: 'pig', x: 3, y: 3 },
            { type: 'cow', x: 14, y: 3 },
            { type: 'chicken', x: 5, y: 12 },
            { type: 'sheep', x: 16, y: 12 },
            { type: 'horse', x: 10, y: 14 }
        ];

        animalData.forEach(data => {
            const animalSprite = this.physics.add.sprite(
                data.x * 64 + 32,
                data.y * 64 + 32,
                data.type
            );
            animalSprite.setCollideWorldBounds(true);
            animalSprite.body.setSize(30, 30);
            animalSprite.setImmovable(true);

            // Gentle bob animation
            const baseY = data.y * 64 + 32;
            this.tweens.add({
                targets: animalSprite,
                y: baseY - 5,
                duration: 1200 + Math.random() * 400,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1
            });

            // Store animal data
            animalSprite.animalType = data.type;
            animalSprite.animalBaseY = baseY;
            this.animals.push(animalSprite);
        });

        // Overlap detection with animals
        this.animals.forEach(animal => {
            this.physics.add.overlap(this.player, animal, this.onAnimalEncounter, null, this);
        });
    }

    onAnimalEncounter(player, animal) {
        if (this.encounterCooldown) return;
        this.encounterCooldown = true;

        // Stop player
        this.player.setVelocity(0, 0);
        this.isMoving = false;

        // Play encounter sound
        this.playEncounterSound();

        // Pause briefly then launch battle
        this.time.delayedCall(400, () => {
            this.scene.pause('GameScene');
            this.scene.launch('BattleScene', { animalType: animal.animalType, animalSprite: animal });
        });
    }

    update() {
        if (!this.player || !this.player.body) return;

        const left = this.cursors.left.isDown || this.wasd.left.isDown;
        const right = this.cursors.right.isDown || this.wasd.right.isDown;
        const up = this.cursors.up.isDown || this.wasd.up.isDown;
        const down = this.cursors.down.isDown || this.wasd.down.isDown;

        let vx = 0;
        let vy = 0;

        if (left) vx = -this.playerSpeed;
        else if (right) vx = this.playerSpeed;

        if (up) vy = -this.playerSpeed;
        else if (down) vy = this.playerSpeed;

        // Diagonal: normalize
        if (vx !== 0 && vy !== 0) {
            vx *= 0.707;
            vy *= 0.707;
        }

        this.player.setVelocity(vx, vy);

        // Stop smoothly when key released
        if (!left && !right) this.player.setVelocityX(0);
        if (!up && !down) this.player.setVelocityY(0);
    }

    playBgMusic() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const loop = () => {
                if (!this.scene.isActive('GameScene')) return;
                const notes = [261.63, 329.63, 392.00, 329.63]; // C E G E
                notes.forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.type = 'triangle';
                    osc.frequency.value = freq;
                    gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.5);
                    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.5 + 0.05);
                    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.5 + 0.4);
                    osc.start(ctx.currentTime + i * 0.5);
                    osc.stop(ctx.currentTime + i * 0.5 + 0.45);
                });
            };
            loop();
            this.time.addEvent({
                delay: 2000,
                callback: loop,
                loop: true
            });
        } catch (e) { /* ignore */ }
    }

    playEncounterSound() {
        const ctx = this.game.globals.audioCtx;
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.3);
        } catch (e) { /* ignore */ }
    }

    resumeFromBattle(won, animalType) {
        this.encounterCooldown = false;
        if (won && animalType) {
            // Remove animal from world
            const animal = this.animals.find(a => a.animalType === animalType);
            if (animal) {
                this.tweens.add({
                    targets: animal,
                    alpha: 0,
                    scale: 0,
                    duration: 500,
                    onComplete: () => {
                        animal.destroy();
                        this.animals = this.animals.filter(a => a !== animal);
                    }
                });
            }

            // Add to collection
            if (!this.game.globals.collectedAnimals.includes(animalType)) {
                this.game.globals.collectedAnimals.push(animalType);
            }

            // Play collect sound
            this.playCollectSound();

            // Check win condition
            if (this.game.globals.collectedAnimals.length >= 5) {
                this.time.delayedCall(600, () => {
                    this.scene.launch('UIScene', { showWin: true });
                });
            }
        }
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
}