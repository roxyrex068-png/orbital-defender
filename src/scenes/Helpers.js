export class Helpers {
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    static normalizeAngle(angle) {
        while (angle < 0) angle += 360;
        while (angle >= 360) angle -= 360;
        return angle;
    }

    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    static randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    static getOrbitPosition(centerX, centerY, radius, angleOffset, multiplier = 0.01) {
        return {
            x: centerX + Math.cos(angleOffset * multiplier) * radius,
            y: centerY + Math.sin(angleOffset * multiplier) * radius
        };
    }
}