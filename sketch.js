let snowflakes = [];
let greeting = "Happy Winter! ❄️";
let spiral = {};
var yScreenOffset = 300;
var xScreenOffset = 260;
var xScreenScale = 360;
var yScreenScale = 360;
var yCamera = 2;
var zCamera = -3;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  for (let i = 0; i < 200; i++) {
    snowflakes.push(new Snowflake());
  }

  spiral = new Spiral();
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

  spiral.display();
  spiral.update();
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

class Spiral {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.size = 10;
    this.speed = 1;
  }

  update() {
    const point = getPointByAngle(frameCount * 0.01, 5, 0, 2);
    this.x = width / 2 + point.x;
    this.y = height / 2 + point.y;
  }

  display() {
    noStroke();
    fill(255, 230);
    circle(this.x, this.y, this.size);
  }
}

function getPointByAngle(theta, factor, angleOffset, rate) {
  var x = theta * factor * Math.cos(theta + angleOffset);
  var z = -theta * factor * Math.sin(theta + angleOffset);
  var y = rate * theta;
  // now that we have 3d coordinates, project them into 2d space:
  var point = projectTo2d(x, y, z);
  // calculate point's color alpha level:
  point.alpha =
    Math.atan((((y * factor) / rate) * 0.1 + 0.02 - z) * 40) * 0.35 + 0.65;

  return point;
}

function projectTo2d(x, y, z) {
  return {
    x: xScreenOffset + xScreenScale * (x / (z - zCamera)),
    y: yScreenOffset + yScreenScale * ((y - yCamera) / (z - zCamera)),
  };
}
