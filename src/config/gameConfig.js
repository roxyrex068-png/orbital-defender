export const GAME_CONFIG = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    dom: {
        createContainer: true
    },
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: { width: 320, height: 180 },
        max: { width: 1920, height: 1080 }
    }
}

export const GAME_SETTINGS = {
    START_LIVES: 1,
    START_SURVIVE_TIME: 30,
    WAVE_INTERVAL: 30,
    ASTEROID_SPEED_BASE: 50,
    ASTEROID_SPEED_INCREMENT: 2,
    FUEL_POINT_VALUE: 50,
    SURVIVE_BONUS: 100,
    MAX_ASTEROIDS_PER_WAVE: 20
}

export const COLORS = {
    BACKGROUND: 0x0a0a2a,
    BACKGROUND_GRADIENT: 0x1a0a2a,
    SHIP: 0x00ffff,
    ASTEROID: 0x666666,
    FUEL_STATION: 0x0088ff,
    FUEL_PICKUP: 0xffff00,
    TEXT: 0xffffff,
    HIT_FEEDBACK: 0xff4444,
    SCORE: 0x00ff00
}