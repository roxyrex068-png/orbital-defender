import { Utils } from '../utils/Utils.js';
import { SoundManager } from '../utils/SoundManager.js';

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.finalScore = data.score;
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
            bg.fillStyle(0xff0000, 0.15);
            bg.fillCircle(x, y, size);
        }

        this.add.text(480, 120, 'GAME OVER', {
            fontSize: '48px',
            fill: '#ff4444',
            fontFamily: 'Orbitron, sans-serif',
            align: 'center',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        const scoreText = this.add.text(480, 200, `Score: ${this.finalScore}`, {
            fontSize: '32px',
            fill: '#ffffff',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        const highScore = localStorage.getItem('orbital-defender-highscore') || 0;
        const isNewRecord = this.finalScore > parseInt(highScore);

        if (isNewRecord) {
            this.add.text(480, 250, 'NEW HIGH SCORE!', {
                fontSize: '28px',
                fill: '#ffff00',
                fontFamily: 'Orbitron, sans-serif'
            }).setOrigin(0.5);
        }

        const playBtn = this.add.text(480, 350, 'PLAY AGAIN', {
            fontSize: '32px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif',
            backgroundColor: 'rgba(0, 0, 40, 0.5)',
            padding: { x: 20, y: 10 },
            borderRadius: 5
        }).setOrigin(0.5);

        const menuBtn = this.add.text(480, 420, 'MAIN MENU', {
            fontSize: '24px',
            fill: '#8888ff',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        playBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => playBtn.setStyle({ fill: '#00ff00' }))
            .on('pointerout', () => playBtn.setStyle({ fill: '#00ffff' }))
            .on('pointerdown', () => {
                console.log('[GameOverScene] PLAY AGAIN clicked');
                this.soundManager.playMenuSound();
                // Stop both scenes and start fresh GameScene
                this.scene.stop('GameOverScene');
                this.scene.stop('GameScene');
                this.scene.start('GameScene');
            });

        menuBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => menuBtn.setStyle({ fill: '#ffffff' }))
            .on('pointerout', () => menuBtn.setStyle({ fill: '#8888ff' }))
            .on('pointerdown', () => {
                console.log('[GameOverScene] MAIN MENU clicked - starting MenuScene');
                this.soundManager.playMenuSound();
                this.scene.start('MenuScene');
            });

        if (isNewRecord) {
            this.soundManager.playGameOverSound();
            localStorage.setItem('orbital-defender-highscore', this.finalScore.toString());
        }

        this.tweens.add({
            targets: scoreText,
            scale: 1.1,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    shutdown() {
        if (this.soundManager) {
            this.soundManager.destroy();
        }
    }
}