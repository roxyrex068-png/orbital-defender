import { Utils } from '../utils/Utils.js';
import { SoundManager } from '../utils/SoundManager.js';
import { GAME_SETTINGS, COLORS } from '../config/gameConfig.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    get gameTime() {
        return this._elapsedTime;
    }

    init() {
        console.log('[GameScene] init() CALLED - resetting state');
        this._elapsedTime = 0;
        this.score = 0;
        this.fuelCollected = 0;
        this.isGameOver = false;
        this._asteroidTimer = 0;
        this._fuelTimer = 0;
        this._touchDirection = 0;
        this.isPaused = false;
        // Physics groups are created in create(), not here
        // (they are destroyed in shutdown())
    }

    create() {
        // Create textures only if they don't already exist (prevents errors on scene restart)
        const texMgr = this.textures;

        // Particle texture for fuel collection effects
        if (!texMgr.exists('sparkle')) {
            const particleCanvas = document.createElement('canvas');
            particleCanvas.width = 4;
            particleCanvas.height = 4;
            const ctx = particleCanvas.getContext('2d');
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.arc(2, 2, 2, 0, Math.PI * 2);
            ctx.fill();
            texMgr.addCanvas('sparkle', particleCanvas);
        }

        // Ship texture
        if (!texMgr.exists('ship')) {
            const shipCanvas = document.createElement('canvas');
            shipCanvas.width = 30;
            shipCanvas.height = 30;
            const shipCtx = shipCanvas.getContext('2d');
            shipCtx.fillStyle = COLORS.SHIP;
            shipCtx.beginPath();
            shipCtx.moveTo(15, 4);
            shipCtx.lineTo(8, 26);
            shipCtx.lineTo(22, 26);
            shipCtx.closePath();
            shipCtx.fill();
            texMgr.addCanvas('ship', shipCanvas);
        }

        // Asteroid texture
        if (!texMgr.exists('asteroid')) {
            const asteroidCanvas = document.createElement('canvas');
            asteroidCanvas.width = 30;
            asteroidCanvas.height = 30;
            const asteroidCtx = asteroidCanvas.getContext('2d');
            asteroidCtx.fillStyle = COLORS.ASTEROID;
            asteroidCtx.beginPath();
            asteroidCtx.arc(15, 15, 15, 0, Math.PI * 2);
            asteroidCtx.fill();
            texMgr.addCanvas('asteroid', asteroidCanvas);
        }

        // Fuel pickup texture
        if (!texMgr.exists('fuel')) {
            const fuelCanvas = document.createElement('canvas');
            fuelCanvas.width = 16;
            fuelCanvas.height = 16;
            const fuelCtx = fuelCanvas.getContext('2d');
            fuelCtx.fillStyle = COLORS.FUEL_PICKUP;
            fuelCtx.beginPath();
            fuelCtx.arc(8, 8, 8, 0, Math.PI * 2);
            fuelCtx.fill();
            texMgr.addCanvas('fuel', fuelCanvas);
        }

        this.setupInput();

        // Auto-focus canvas for keyboard input (especially important for testing)
        if (this.game.canvas) {
            this.game.canvas.focus();
        }

        this.createBackground();

        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        this.ship = this.physics.add.sprite(centerX, centerY, 'ship');
        this.ship.setOrigin(0.5, 0.5);
        this.ship.setCircle(10);
        this.ship.setCollideWorldBounds(true);
        this.ship.orbitRadius = 150;
        this.ship.angleOffset = 0;

        this.asteroids = this.physics.add.group();
        this.fuelPickups = this.physics.add.group();

        this.physics.add.collider(this.ship, this.asteroids, this.handleCollision, null, this);
        this.physics.add.overlap(this.ship, this.fuelPickups, this.collectFuel, null, this);

        this.createUI();
        this.createFuelStation(centerX, centerY);

        // Initialize sound manager
        this.soundManager = new SoundManager(this);
    }

    shutdown() {
        console.log('[GameScene] shutdown() called - cleaning up');
        // Destroy all physics objects
        if (this.asteroids) {
            this.asteroids.clear(true, true);
        }
        this.asteroids = null;
        if (this.fuelPickups) {
            this.fuelPickups.clear(true, true);
        }
        this.fuelPickups = null;
        if (this.ship) {
            this.ship.destroy();
            this.ship = null;
        }
        if (this.fuelStation) {
            this.fuelStation.destroy();
        }
        if (this.scoreText) {
            this.scoreText.destroy();
        }
        if (this.timeText) {
            this.timeText.destroy();
        }
        if (this.backgroundGraphics) {
            this.backgroundGraphics.destroy();
        }
        if (this.particles) {
            this.particles.destroy();
        }
        if (this.soundManager) {
            this.soundManager.destroy();
        }
        // Stop all tweens
        this.tweens.killAll();
        // Remove input listeners by resetting keys
        if (this.keys && this.input.keyboard && typeof this.input.keyboard.releaseAllKeys === 'function') {
            this.input.keyboard.releaseAllKeys();
            this.keys = null;
        }
        // Clear touch direction
        this._touchDirection = 0;

        // Remove pointer/touch input listeners to prevent accumulation on restart
        if (this._pointerMoveHandler) {
            this.input.off('pointermove', this._pointerMoveHandler, null, this);
        }
        if (this._pointerUpHandler) {
            this.input.off('pointerup', this._pointerUpHandler, null, this);
        }
        if (this._pointerOutHandler) {
            this.input.off('pointerout', this._pointerOutHandler, null, this);
        }

        // Remove canvas focus listeners
        if (this.game.canvas && this._canvasFocusHandler) {
            this.game.canvas.removeEventListener('focus', this._canvasFocusHandler);
            this.game.canvas.removeEventListener('blur', this._canvasBlurHandler);
        }
    }

    setupInput() {
        // Release any currently pressed keys before creating new ones
        // Only call if the keyboard manager is available (may not be in tests)
        if (this.input.keyboard && typeof this.input.keyboard.releaseAllKeys === 'function') {
            this.input.keyboard.releaseAllKeys();
        }

        this.keys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            rotateLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
            rotateRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            pause: Phaser.Input.Keyboard.KeyCodes.ESC
        });

        // Log key mapping for debugging
        console.log('[setupInput] Keys mapped:', {
            left: this.keys.left,
            right: this.keys.right,
            rotateLeft: this.keys.rotateLeft,
            rotateRight: this.keys.rotateRight,
            pause: this.keys.pause
        });

        // Frame-rate independent touch/mouse rotation (degrees per second)
        this.touchRotationSpeed = 180;

        // Track canvas focus for keyboard input
        // Assume focused in tests, actual focus event will update this
        this.canvasFocused = true;

        // Store handlers for removal in shutdown
        this._pointerMoveHandler = (pointer) => {
            if (!pointer || this.isGameOver || this.isPaused || !this.ship) {
                return;
            }
            const centerX = this.cameras.main.centerX;
            this._touchDirection = pointer.x < centerX ? -1 : 1;
        };
        this._pointerUpHandler = () => {
            this._touchDirection = 0;
        };
        this._pointerOutHandler = () => {
            this._touchDirection = 0;
        };

        this.input.on('pointermove', this._pointerMoveHandler, null, this);
        this.input.on('pointerup', this._pointerUpHandler, null, this);
        this.input.on('pointerout', this._pointerOutHandler, null, this);

        // Create particles for fuel collection effect
        // Phaser 3.60+ passes config directly to add.particles()
        this.particles = this.add.particles('sparkle', {
            speed: { min: 50, max: 150 },
            scale: { start: 0.3, end: 0 },
            alpha: { start: 1, end: 0 },
            blendMode: 'ADD',
           maxParticles: 50,
            emitOnDestroy: true
        });

        // Canvas focus handlers - stored for removal in shutdown
        this._canvasFocusHandler = () => {
            this.canvasFocused = true;
            console.log('[GameScene] Canvas gained focus');
        };
        this._canvasBlurHandler = () => {
            this.canvasFocused = false;
        };

        // Only accept keyboard input when canvas has focus
        const canvas = this.game.canvas;
        canvas.addEventListener('focus', this._canvasFocusHandler);
        canvas.addEventListener('blur', this._canvasBlurHandler);

        // Remove keyboard input listeners before adding new ones
        // This prevents test contamination from previous key states
    }

    createBackground() {
        const graphics = this.add.graphics();
        graphics.fillStyle(COLORS.BACKGROUND, 1);
        graphics.fillRect(0, 0, 960, 540);

        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 960;
            const y = Math.random() * 540;
            const size = Math.random() * 2;
            graphics.fillStyle(0xffffff, 0.1);
            graphics.fillCircle(x, y, size);
        }
    }

    createFuelStation(x, y) {
        this.fuelStation = this.add.circle(x, y, 10, COLORS.FUEL_STATION, 0.5);
        this.tweens.add({
            targets: this.fuelStation,
            scale: 1.5,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }

    createUI() {
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: '24px',
            fill: '#ffffff',
            fontFamily: 'Orbitron, sans-serif'
        });

        this.timeText = this.add.text(20, 50, 'Time: 0:00', {
            fontSize: '18px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif'
        });

        // Pause overlay (hidden by default)
        this.pauseOverlay = this.add.graphics();
        this.pauseText = this.add.text(480, 270, 'PAUSED', {
            fontSize: '48px',
            fill: '#ffff00',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);
        this.pauseText.setVisible(false);
        this.pauseOverlay.setVisible(false);
    }

    togglePause() {
        if (this.isGameOver) return;
        
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.pauseOverlay.setVisible(true);
            this.pauseText.setVisible(true);
            // Dim the screen
            this.pauseOverlay.fillStyle(0x000000, 0.5);
            this.pauseOverlay.fillRect(0, 0, 960, 540);
        } else {
            this.pauseOverlay.setVisible(false);
            this.pauseText.setVisible(false);
            this.pauseOverlay.clear();
        }
    }

    update(time, delta) {
        if (this.isGameOver) return;
        if (this.isPaused) return;

        this._elapsedTime += delta;

        const ROTATION_SPEED = 180;
        const rotationAmount = ROTATION_SPEED * (delta / 1000);

        const lastAngle = this.ship.angleOffset;

        let rotated = false;

        // Handle pause toggle
        if (this.keys.pause && this.keys.pause.isDown) {
            this.togglePause();
        }

        // Only accept keyboard input when canvas has focus
        // This prevents test contamination from unexpected key presses
        const acceptKeyboard = this.canvasFocused && this.keys;

        // Handle keyboard rotation controls with defensive checks
        if (acceptKeyboard && this.keys.rotateLeft && this.keys.rotateLeft.isDown) {
            this.ship.angleOffset -= rotationAmount;
            rotated = true;
        }
        if (acceptKeyboard && this.keys.rotateRight && this.keys.rotateRight.isDown) {
            this.ship.angleOffset += rotationAmount;
            rotated = true;
        }
        if (acceptKeyboard && this.keys.left && this.keys.left.isDown) {
            this.ship.angleOffset -= rotationAmount;
            rotated = true;
        }
        if (acceptKeyboard && this.keys.right && this.keys.right.isDown) {
            this.ship.angleOffset += rotationAmount;
            rotated = true;
        }

        // Log key state changes
        if (rotated) {
            console.log(`[UPDATE] Angle changed: ${lastAngle.toFixed(2)} → ${this.ship.angleOffset.toFixed(2)}`, {
                rotateLeft: this.keys?.rotateLeft?.isDown,
                rotateRight: this.keys?.rotateRight?.isDown,
                left: this.keys?.left?.isDown,
                right: this.keys?.right?.isDown,
                canvasFocused: this.canvasFocused
            });
        }

        // Touch/mouse rotation (frame-rate independent)
        if (this._touchDirection !== undefined && this._touchDirection !== 0) {
            this.ship.angleOffset += this._touchDirection * rotationAmount * 0.5;
        }

        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // angleOffset is in degrees, convert to radians for Math.cos/sin
        this.ship.x = centerX + Math.cos((this.ship.angleOffset * Math.PI) / 180) * this.ship.orbitRadius;
        this.ship.y = centerY + Math.sin((this.ship.angleOffset * Math.PI) / 180) * this.ship.orbitRadius;
        // Set visual rotation to match angleOffset (for player feedback)
        this.ship.rotation = (this.ship.angleOffset * Math.PI) / 180;

        this.spawnAsteroids(delta);
        this.spawnFuelPickups(delta);
        this.updateScore();
    }

    spawnAsteroids(delta) {
        this._asteroidTimer += delta;
        if (this._asteroidTimer > 1000) {
            this._asteroidTimer = 0;
            this.spawnAsteroid();
        }
    }

    spawnAsteroid() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const corner = Phaser.Math.Between(0, 3);
        let x, y;

        if (corner === 0) { x = Math.random() > 0.5 ? -20 : 980; y = Math.random() * 540; }
        else if (corner === 1) { x = Math.random() > 0.5 ? -20 : 980; y = Math.random() * 540; }
        else if (corner === 2) { x = Math.random() * 960; y = Math.random() > 0.5 ? -20 : 560; }
        else { x = Math.random() * 960; y = Math.random() > 0.5 ? -20 : 560; }

        const asteroid = this.asteroids.create(x, y, 'asteroid');
        asteroid.setCircle(Phaser.Math.Between(8, 15));
        asteroid.body.setVelocity(
            Phaser.Math.Between(-100, 100),
            Phaser.Math.Between(-100, 100)
        );
        asteroid.body.setGravity(0, 50);
    }

    spawnFuelPickups(delta) {
        this._fuelTimer += delta;
        if (this._fuelTimer > 10000) {
            this._fuelTimer = 0;
            this.spawnFuelPickup();
        }
    }

    spawnFuelPickup() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const x = centerX + Phaser.Math.Between(-300, 300);
        const y = centerY + Phaser.Math.Between(-200, 200);

        const pickup = this.fuelPickups.create(x, y, 'fuel');
        pickup.setCircle(8);
        pickup.body.setVelocity(20, 20);
    }

    handleCollision() {
        if (this.isGameOver) return;

        this.cameras.main.shake(300, 0.01);
        this.isGameOver = true;
        this.soundManager.playHitSound();
        this.scene.stop(); // Stop instead of pause to allow proper restart
        this.scene.run('GameOverScene', { score: this.score });
    }

    collectFuel(pickup) {
        if (this.isGameOver) return;

        pickup.disableBody();
        this.score += GAME_SETTINGS.FUEL_POINT_VALUE;
        this.fuelCollected++;
        this.scoreText.setText(`Score: ${this.score}`);

        // Play collection sound
        this.soundManager.playCollectSound();

        // Create particle effect at pickup location
        if (this.particles) {
            this.particles.emitParticleAt(pickup.x, pickup.y, 15);
        }

        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        
        const flash = this.add.text(centerX, centerY, '+50', {
            fontSize: '24px',
            fill: '#ffff00',
            fontFamily: 'Orbitron, sans-serif',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        // Create a glowing effect around the ship
        const glow = this.add.circle(centerX, centerY, 25, 0xffff00, 0.3);
        
        this.tweens.add({
            targets: [flash, glow],
            x: centerX + Phaser.Math.Between(-30, 30),
            y: centerY - 50,
            alpha: 0,
            scale: { start: 1, end: 0 },
            duration: 500,
            ease: 'Power2',
            onComplete: (tween) => {
                const t = tween.targets[0];
                if (t) t.destroy();
                const g = tween.targets[1];
                if (g) g.destroy();
            }
        });
    }

    updateScore() {
        const gameTimeSec = Math.floor(this._elapsedTime / 1000);
        this.score = gameTimeSec * 1 + this.fuelCollected * 50;
        this.scoreText.setText(`Score: ${this.score}`);
        this.timeText.setText(`Time: ${Utils.formatTime(gameTimeSec)}`);
    }
}