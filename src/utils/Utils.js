export class Utils {
    static getRandomColor() {
        const colors = [0x00ffff, 0xff00ff, 0xffff00, 0xff8800, 0x8800ff];
        return Math.floor(Math.random() * colors.length);
    }

    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    static getLocalStorageKey() {
        return 'orbital-defender-highscore';
    }

    static saveHighScore(score) {
        const current = this.loadHighScore();
        if (score > current) {
            localStorage.setItem(this.getLocalStorageKey(), score.toString());
            return true;
        }
        return false;
    }

    static loadHighScore() {
        const saved = localStorage.getItem(this.getLocalStorageKey());
        return saved ? parseInt(saved, 10) : 0;
    }
}