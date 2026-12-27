import { Utils } from '../utils/Utils.js';
import { SoundManager } from '../utils/SoundManager.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.soundManager = new SoundManager(this);
        const bg = this.add.graphics();
        bg.fillStyle(0x0a0a2a, 1);
        bg.fillRect(0, 0, 960, 540);

        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 960;
            const y = Math.random() * 540;
            const size = Math.random() * 3;
            bg.fillStyle(0xffffff, 0.15);
            bg.fillCircle(x, y, size);
        }

        this.add.text(480, 100, 'ORBITAL DEFENDER', {
            fontSize: '48px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif',
            align: 'center',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(480, 200, 'Survive the asteroid ring', {
            fontSize: '18px',
            fill: '#ffffff',
            fontFamily: 'Orbitron, sans-serif',
            align: 'center'
        }).setOrigin(0.5);

        const playBtn = this.add.text(480, 320, 'PLAY', {
            fontSize: '36px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif',
            backgroundColor: 'rgba(0, 0, 40, 0.5)',
            padding: { x: 20, y: 10 },
            borderRadius: 5
        }).setOrigin(0.5);

        const settingsBtn = this.add.text(480, 380, 'SETTINGS', {
            fontSize: '20px',
            fill: '#8888ff',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        const highScore = localStorage.getItem('orbital-defender-highscore') || 0;
        this.add.text(480, 460, `High Score: ${highScore}`, {
            fontSize: '16px',
            fill: '#ffff00',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        playBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => playBtn.setStyle({ fill: '#00ff00' }))
            .on('pointerout', () => playBtn.setStyle({ fill: '#00ffff' }))
            .on('pointerdown', () => {
                this.soundManager.playMenuSound();
                this.scene.start('GameScene');
            });

        settingsBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => settingsBtn.setStyle({ fill: '#ffffff' }))
            .on('pointerout', () => settingsBtn.setStyle({ fill: '#8888ff' }))
            .on('pointerdown', () => {
                this.soundManager.playMenuSound();
                this.scene.start('SettingsScene');
            });

        this.tweens.add({
            targets: playBtn,
            scale: 1.1,
            duration: 200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    shutdown() {
        if (this.soundManager) {
            this.soundManager.destroy();
        }
    }
}