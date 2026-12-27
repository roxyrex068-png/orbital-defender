import { Utils } from '../utils/Utils.js';

export class SettingsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SettingsScene' });
    }

    create() {
        const bg = this.add.graphics();
        bg.fillStyle(0x0a0a2a, 1);
        bg.fillRect(0, 0, 960, 540);

        this.add.text(480, 80, 'SETTINGS', {
            fontSize: '36px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        const backBtn = this.add.text(80, 500, '< BACK', {
            fontSize: '20px',
            fill: '#00ffff',
            fontFamily: 'Orbitron, sans-serif'
        }).setOrigin(0.5);

        backBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => backBtn.setStyle({ fill: '#00ff00' }))
            .on('pointerout', () => backBtn.setStyle({ fill: '#00ffff' }))
            .on('pointerdown', () => {
                this.scene.start('MenuScene');
            });

        // Load persisted settings
        let savedVolume = parseFloat(localStorage.getItem('orbital-defender-volume')) || 1.0;
        let savedMuted = localStorage.getItem('orbital-defender-muted') === 'true';
        let isMuted = savedMuted;
        
        const volumeLabel = this.add.text(400, 250, 'Volume', {
            fontSize: '24px',
            fill: '#ffffff',
            fontFamily: 'Orbitron, sans-serif'
        });

        const volumeValue = this.add.text(600, 250, `${Math.round((isMuted ? 0 : savedVolume) * 100)}%`, {
            fontSize: '24px',
            fill: isMuted ? '#ff6666' : '#00ffff',
            fontFamily: 'Orbitron, sans-serif'
        });

        const sliderBG = this.add.graphics();
        sliderBG.fillStyle(0x333333, 1);
        sliderBG.fillRect(400, 290, 200, 10);
        sliderBG.fillCircle(500, 295, 8);
        sliderBG.fillCircle(500, 295, 6);

        const slider = this.add.graphics();
        let sliderPos = 420 + ((isMuted ? 0 : savedVolume) * 260);

        const updateVolume = (pos) => {
            sliderPos = Phaser.Math.Clamp(pos, 420, 680);
            const volume = (sliderPos - 420) / 260;
            if (!isMuted) {
                volumeValue.setText(`${Math.round(volume * 100)}%`);
                volumeValue.setColor('#00ffff');
            }
            if (this.game) {
                this.game.volume = isMuted ? 0 : volume;
            }
            localStorage.setItem('orbital-defender-volume', (isMuted ? 0 : volume).toString());
            return volume;
        };

        this.input.on('pointermove', (pointer) => {
            if (!pointer) return;
            if (pointer.isDown && pointer.x > 400 && pointer.x < 700 && pointer.y > 270 && pointer.y < 330) {
                updateVolume(pointer.x);
            }
        });

        const muteBtn = this.add.text(400, 350, isMuted ? 'MUTE: ON' : 'MUTE: OFF', {
            fontSize: '24px',
            fill: isMuted ? '#ff6666' : '#00ffff',
            fontFamily: 'Orbitron, sans-serif'
        });

        muteBtn.setInteractive({ useHandCursor: true })
            .on('pointerover', () => muteBtn.setStyle({ fill: isMuted ? '#ffaaaa' : '#00ff99' }))
            .on('pointerout', () => muteBtn.setStyle({ fill: isMuted ? '#ff6666' : '#00ffff' }))
            .on('pointerdown', () => {
                isMuted = !isMuted;
                muteBtn.setText(isMuted ? 'MUTE: ON' : 'MUTE: OFF');
                muteBtn.setColor(isMuted ? '#ff6666' : '#00ffff');
                volumeValue.setText(`${Math.round((isMuted ? 0 : savedVolume) * 100)}%`);
                volumeValue.setColor(isMuted ? '#ff6666' : '#00ffff');
                if (this.game) {
                    this.game.volume = isMuted ? 0 : savedVolume;
                }
                localStorage.setItem('orbital-defender-muted', isMuted.toString());
            });

        this.add.text(400, 400, 'Touch the screen to rotate your ship.', {
            fontSize: '16px',
            fill: '#888888',
            fontFamily: 'Orbitron, sans-serif',
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(400, 430, 'Drag left/right to change direction.', {
            fontSize: '16px',
            fill: '#888888',
            fontFamily: 'Orbitron, sans-serif',
            align: 'center'
        }).setOrigin(0.5);
    }
}