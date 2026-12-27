export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        const orbitron = document.createElement('link');
        orbitron.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap';
        document.head.appendChild(orbitron);
    }

    create() {
        this.scene.start('MenuScene');
    }
}