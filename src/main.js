import Phaser from 'phaser';
window.Phaser = Phaser;

import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { GAME_CONFIG } from './config/gameConfig.js';

class Game {
    constructor() {
        this.config = { ...GAME_CONFIG };
        this.config.scene = [BootScene, MenuScene, GameScene, SettingsScene, GameOverScene];
        this.game = new Phaser.Game(this.config);
        this.volume = 1.0;
    }
}

window.addEventListener('load', () => {
    const gameInstance = new Game();

    // Expose testability hook when URL contains ?test
    if (window.location.search.includes('test')) {
        // Store the Phaser game instance for testing
        window.__game = gameInstance;
        window.__phaserGame = gameInstance.game;
        console.log('[TEST] Game instance exposed via window.__game');

        // Helper to get scene by key
        // In Phaser 3.90+, use getScene() method on the scene plugin
        gameInstance.getScene = (key) => {
            const scene = gameInstance.game.scene.getScene(key);
            if (scene) {
                // Add helper method for Phaser 3.90 compatibility
                scene.isActive = () => gameInstance.game.scene.isActive(key);
                scene.key = key;
            }
            return scene;
        };

        // Expose scenes array directly
        gameInstance.getScenes = () => {
            const scenePlugin = gameInstance.game.scene;
            const sceneKeys = ['BootScene', 'MenuScene', 'GameScene', 'SettingsScene', 'GameOverScene'];
            const scenes = [];

            for (let i = 0; i < sceneKeys.length; i++) {
                const key = sceneKeys[i];
                try {
                    const scene = scenePlugin.getScene(key);
                    if (scene) {
                        // Add helper properties for Phaser 3.90 compatibility
                        scene.isActive = () => scenePlugin.isActive(key);
                        scene.key = key;
                        scenes.push(scene);
                    }
                } catch (e) {
                    // Scene might not exist yet
                }
            }

            return scenes;
        };
    }
});