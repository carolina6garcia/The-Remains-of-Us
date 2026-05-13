const HOME_X = 30, HOME_Y = 30, HOME_R = 30;
const WANDER_AMT = 0.01;
const MAX_SPEED = 2;
const MAX_FORCE = 0.03;
const FLEE_R = 40;
const BAT_SCALE = 0.1;

// These bats will sit in the left corner of the room and wander until the user's mouse comes forward and disrupts them.
class Bat {
    constructor() {
        this.px = HOME_X + random(-HOME_R, HOME_R);
        this.py = HOME_Y + random(-HOME_R, HOME_R);
        this.vx = random(-1, 1);
        this.vy = random(-1, 1);
        this.wanderAngle = random(TWO_PI);
    }

    update() {
        // Set up wandering with Perlin Noise.
        this.wanderAngle += (noise(frameCount * 0.008, this.px * 0.01) - 0.5) * WANDER_AMT * 6;
        this.vx += cos(this.wanderAngle) * WANDER_AMT;
        this.vy += sin(this.wanderAngle) * WANDER_AMT;

        
        // Push Bat away from mouse when it's close
        let dx = this.px - mouseX;
        let dy = this.py - mouseY;
        let d = sqrt(dx * dx + dy * dy);
        if (d < FLEE_R && d > 0.5) {
            let desiredX = (dx / d) * MAX_SPEED;
            let desiredY = (dy / d) * MAX_SPEED;
            this.vx += (desiredX - this.vx) * MAX_FORCE * 8;
            this.vy += (desiredY - this.vy) * MAX_FORCE * 8;
        }

        // Pull bat back home if too far
        let zx = this.px - HOME_X;
        let zy = this.py - HOME_Y;
        let zd = sqrt(zx * zx + zy * zy);
        if (zd > HOME_R) {
            let pull = ((zd - HOME_R) / HOME_R) * MAX_FORCE * 3;
            this.vx += (-zx / zd) * pull;
            this.vy += (-zy / zd) * pull;
        }

        // Clamp to max speed
        let speed = sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > MAX_SPEED) {
            this.vx = (this.vx / speed) * MAX_SPEED;
            this.vy = (this.vy / speed) * MAX_SPEED;
        }

        // nudge off canvas edge
        if (this.px < 20) this.vx += 0.3;
        if (this.px > width - 20) this.vx -= 0.3;
        if (this.py < 20) this.vy += 0.3;
        if (this.px > height - 20) this.vy -= 0.3;

        this.px += this.vx;
        this.py += this.vy;
    }

    draw() {
        let bw = batIMG.width * BAT_SCALE;
        let bh = batIMG.height * BAT_SCALE;
        push();
            translate(this.px, this.py);
            image(batIMG, -bw / 2, -bh / 2, bw, bh);
        pop();
    }
}
