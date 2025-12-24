let snowflakes = [];
let greeting = "Happy Winter! ❄️";

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  for (let i = 0; i < 200; i++) {
    snowflakes.push(new Snowflake());
  }
}

function draw() {
  background(20, 30, 50);

  // Greeting text
  fill(255);
  textSize(48);
  text(greeting, width / 2, height / 3);

  // Snowflakes
  for (let flake of snowflakes) {
    flake.update();
    flake.display();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Snowflake {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = random(width);
    this.y = random(-height, 0);
    this.size = random(2, 6);
    this.speed = random(0.5, 2);
  }

  update() {
    this.y += this.speed;

    // Mouse / touch interaction
    let d = dist(this.x, this.y, mouseX, mouseY);
    if (d < 80) {
      this.x += (this.x - mouseX) * 0.05;
      this.y += (this.y - mouseY) * 0.05;
    }

    // Reset when off screen
    if (this.y > height) {
      this.reset();
    }
  }

  display() {
    noStroke();
    fill(255, 230);
    circle(this.x, this.y, this.size);
  }
}
