let snowflakes = [];
let sparkles = [];
let stars = [];
let aurora;
let christmasTree;
let village;

let mainGreeting = "Merry Christmas";
let subGreeting = "Warmest wishes for a joyful holiday season & happy new year!";

// Web Audio Synth for festive bell chimes
let audioCtx;
let isSoundOn = false;
const CHIME_NOTES = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51]; // C5, E5, G5, B5, C6, E6

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("canvas-container");

  // Create background stars
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: random(width),
      y: random(height * 0.6),
      size: random(1, 3),
      alpha: random(100, 255),
      speed: random(0.01, 0.04)
    });
  }

  // Create Aurora
  aurora = new Aurora();

  // Create Snowflakes
  for (let i = 0; i < 220; i++) {
    snowflakes.push(new Snowflake());
  }

  // Create Tree & Village Scene
  christmasTree = new ChristmasTree();
  village = new Village();

  // DOM Event Listeners for UI
  setupUI();
}

function draw() {
  // Deep Night Gradient Sky
  drawSkyGradient();

  // Draw Twinkling Stars
  drawStars();

  // Draw Aurora Borealis Wave
  aurora.update();
  aurora.display();

  // Draw Snowy Hills & Cabins (Village)
  village.display();

  // Draw Interactive Particle Christmas Tree
  christmasTree.update();
  christmasTree.display();

  // Draw & Update Snowflakes
  for (let flake of snowflakes) {
    flake.update();
    flake.display();
  }

  // Draw Magic Click Sparkles / Fireworks
  for (let i = sparkles.length - 1; i >= 0; i--) {
    sparkles[i].update();
    sparkles[i].display();
    if (sparkles[i].isDead()) {
      sparkles.splice(i, 1);
    }
  }

  // Draw Typography Card Header
  drawPostcardTypography();
}

function drawSkyGradient() {
  let topColor = color(5, 11, 24);
  let bottomColor = color(18, 32, 58);
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(topColor, bottomColor, inter);
    stroke(c);
    line(0, y, width, y);
  }
}

function drawStars() {
  noStroke();
  for (let s of stars) {
    s.alpha += sin(frameCount * s.speed) * 2;
    fill(255, 255, 255, constrain(s.alpha, 50, 255));
    circle(s.x, s.y, s.size);
  }
}

function drawPostcardTypography() {
  push();
  textAlign(CENTER, TOP);
  
  // Title Glow
  textFont('Great Vibes', 72);
  let titleY = max(40, height * 0.08);

  // Responsive font size
  let titleSize = constrain(width * 0.065, 42, 85);
  textSize(titleSize);

  // Glow shadow
  fill(255, 215, 0, 40);
  text(mainGreeting, width / 2 + 2, titleY + 2);
  fill(255, 215, 0, 70);
  text(mainGreeting, width / 2 - 1, titleY - 1);

  // Main Golden text
  fill(255, 238, 170);
  text(mainGreeting, width / 2, titleY);

  // Subtext
  textFont('Montserrat', 16);
  let subSize = constrain(width * 0.014, 13, 20);
  textSize(subSize);
  fill(230, 240, 255, 220);
  textStyle(NORMAL);
  text(subGreeting, width / 2, titleY + titleSize * 1.1);
  pop();
}

function mousePressed() {
  // Avoid launching sparkles if clicking modal or UI button
  let modal = document.getElementById("message-modal");
  if (modal.classList.contains("active")) return;
  if (mouseY < 80 && mouseX > width - 250) return;

  // Create a firework burst at click position
  let burstColor = random([
    color(255, 215, 0),   // Gold
    color(255, 100, 130), // Festive Rose
    color(100, 230, 255), // Ice Blue
    color(180, 255, 180)  // Emerald
  ]);

  for (let i = 0; i < 35; i++) {
    sparkles.push(new Sparkle(mouseX, mouseY, burstColor));
  }

  // Play chime note if sound is enabled
  if (isSoundOn) {
    playRandomChime();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (christmasTree) christmasTree.reposition();
  if (village) village.reposition();
}

/* ===================================================
   MODULE: Aurora Borealis (Northern Lights)
   =================================================== */
class Aurora {
  constructor() {
    this.offset1 = 0;
    this.offset2 = 1000;
  }

  update() {
    this.offset1 += 0.003;
    this.offset2 += 0.002;
  }

  display() {
    push();
    noStroke();
    
    // Band 1: Emerald Green Glow
    for (let i = 0; i < 3; i++) {
      beginShape();
      fill(0, 230, 160, 18 - i * 4);
      vertex(0, height);
      for (let x = 0; x <= width; x += 30) {
        let n = noise(this.offset1 + x * 0.0015, i * 0.5);
        let y = map(n, 0, 1, height * 0.05, height * 0.45) + sin(x * 0.002) * 40;
        vertex(x, y);
      }
      vertex(width, height);
      endShape(CLOSE);
    }

    // Band 2: Violet / Cyan Shimmer
    beginShape();
    fill(120, 90, 255, 14);
    vertex(0, height);
    for (let x = 0; x <= width; x += 40) {
      let n = noise(this.offset2 + x * 0.001);
      let y = map(n, 0, 1, height * 0.1, height * 0.5);
      vertex(x, y);
    }
    vertex(width, height);
    endShape(CLOSE);
    pop();
  }
}

/* ===================================================
   MODULE: Snowflake Physics & Rendering
   =================================================== */
class Snowflake {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = random(width);
    this.y = random(-height * 0.5, 0);
    this.size = random(2.5, 6.5);
    this.speedY = map(this.size, 2.5, 6.5, 0.6, 2.2);
    this.speedX = random(-0.5, 0.5);
    this.wobble = random(100);
    this.opacity = random(140, 240);
  }

  update() {
    this.wobble += 0.02;
    this.y += this.speedY;
    this.x += sin(this.wobble) * 0.5 + this.speedX;

    // React to mouse proximity
    let d = dist(this.x, this.y, mouseX, mouseY);
    if (d < 100) {
      let angle = atan2(this.y - mouseY, this.x - mouseX);
      let force = map(d, 0, 100, 3, 0);
      this.x += cos(angle) * force;
      this.y += sin(angle) * force;
    }

    if (this.y > height + 10) {
      this.reset();
    }
  }

  display() {
    noStroke();
    fill(245, 250, 255, this.opacity);
    circle(this.x, this.y, this.size);
  }
}

/* ===================================================
   MODULE: Snowy Village & Cozy Cabins
   =================================================== */
class Village {
  constructor() {
    this.reposition();
    this.smokeParticles = [];
  }

  reposition() {
    // Generate chimney locations relative to screen
    this.cabins = [
      { x: width * 0.18, y: height * 0.84, w: 90, h: 55 },
      { x: width * 0.82, y: height * 0.86, w: 110, h: 65 }
    ];
  }

  display() {
    push();

    // Background Snowy Hills
    noStroke();
    fill(15, 28, 48);
    ellipse(width * 0.25, height * 0.95, width * 0.8, height * 0.4);
    ellipse(width * 0.75, height * 0.96, width * 0.85, height * 0.42);

    // Foreground Snowdrift
    fill(24, 42, 68);
    ellipse(width * 0.5, height * 1.05, width * 1.2, height * 0.45);

    // Render Cabins
    for (let c of this.cabins) {
      this.drawCabin(c.x, c.y, c.w, c.h);
    }

    // Update Smoke
    if (frameCount % 12 === 0) {
      for (let c of this.cabins) {
        this.smokeParticles.push({
          x: c.x + c.w * 0.25,
          y: c.y - c.h * 0.7,
          size: random(6, 12),
          alpha: 150,
          vx: random(-0.3, 0.3),
          vy: random(-0.8, -1.4)
        });
      }
    }

    // Render Chimney Smoke
    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      let p = this.smokeParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.size += 0.2;
      p.alpha -= 1.5;
      fill(200, 210, 230, constrain(p.alpha, 0, 150));
      circle(p.x, p.y, p.size);
      if (p.alpha <= 0) this.smokeParticles.splice(i, 1);
    }

    pop();
  }

  drawCabin(x, y, w, h) {
    push();
    // House Body
    fill(40, 25, 20);
    rectMode(CENTER);
    rect(x, y, w, h, 4);

    // Roof with snow layer
    fill(25, 18, 15);
    triangle(x - w / 2 - 8, y - h / 2, x + w / 2 + 8, y - h / 2, x, y - h - 10);
    
    fill(235, 245, 255);
    beginShape();
    vertex(x - w / 2 - 10, y - h / 2 + 4);
    vertex(x, y - h - 14);
    vertex(x + w / 2 + 10, y - h / 2 + 4);
    vertex(x + w / 2 + 6, y - h / 2 - 4);
    vertex(x, y - h - 6);
    vertex(x - w / 2 - 6, y - h / 2 - 4);
    endShape(CLOSE);

    // Chimney
    fill(55, 35, 30);
    rect(x + w * 0.25, y - h * 0.6, 14, 22);

    // Warm Glowing Window
    fill(255, 200, 80, 230 + sin(frameCount * 0.05 + x) * 25);
    rect(x - w * 0.2, y, 20, 22, 3);
    fill(255, 240, 180, 150);
    rect(x - w * 0.2, y, 16, 18, 2);

    // Door
    fill(20, 12, 10);
    rect(x + w * 0.2, y + h * 0.15, 16, 26, 2);

    pop();
  }
}

/* ===================================================
   MODULE: Interactive Particle Christmas Tree
   =================================================== */
class ChristmasTree {
  constructor() {
    this.lights = [];
    this.reposition();
  }

  reposition() {
    this.x = width / 2;
    this.y = height * 0.82;
    this.h = constrain(height * 0.42, 260, 480);
    this.w = this.h * 0.65;

    // Generate Fairy Lights & Ornaments
    this.lights = [];
    let layers = 70;
    for (let i = 0; i < layers; i++) {
      // i=0 is bottom (relY ~ 0), i=layers is top (relY ~ -this.h)
      let progress = i / layers; // 0 (bottom) to 1 (top)
      let relY = -progress * this.h * 0.95; 
      let layerW = (1 - progress) * this.w * 0.9; // wide at bottom (progress=0), narrow at top (progress=1)
      let count = Math.floor(map(1 - progress, 0, 1, 1, 8));
      for (let j = 0; j < count; j++) {
        this.lights.push({
          relX: random(-layerW / 2, layerW / 2),
          relY: relY,
          size: random(5, 10),
          color: random([
            color(255, 60, 60),   // Ruby Red
            color(255, 215, 0),  // Gold
            color(80, 220, 255),  // Diamond Blue
            color(255, 160, 220), // Soft Pink
            color(120, 255, 150)  // Emerald
          ]),
          blinkPhase: random(100),
          blinkSpeed: random(0.03, 0.08)
        });
      }
    }
  }

  update() {
    // Tree responds to subtle mouse movement
  }

  display() {
    push();
    translate(this.x, this.y);

    // Trunk
    fill(35, 20, 15);
    noStroke();
    rect( -18, -25, 36, 50, 4);

    // Layered Pine Foliage (Deep Emerald Gradient)
    let tiers = 5;
    for (let t = 0; t < tiers; t++) {
      let ty = map(t, 0, tiers, -this.h * 0.1, -this.h * 0.85);
      let tw = map(t, 0, tiers, this.w, this.w * 0.25);
      let th = this.h * 0.28;

      fill(10, 45 - t * 4, 30 - t * 2);
      triangle(-tw / 2, ty, tw / 2, ty, 0, ty - th);

      // Snow on branches
      fill(230, 242, 255, 220);
      beginShape();
      vertex(-tw / 2, ty);
      bezierVertex(-tw * 0.25, ty + 10, tw * 0.25, ty + 10, tw / 2, ty);
      vertex(tw / 2 - 8, ty - 6);
      vertex(-tw / 2 + 8, ty - 6);
      endShape(CLOSE);
    }

    // Glowing Fairy Lights
    for (let l of this.lights) {
      let pulse = sin(frameCount * l.blinkSpeed + l.blinkPhase);
      let alphaVal = map(pulse, -1, 1, 100, 255);
      
      // Outer Glow
      fill(red(l.color), green(l.color), blue(l.color), alphaVal * 0.3);
      circle(l.relX, l.relY, l.size * 2);

      // Core Light
      fill(red(l.color), green(l.color), blue(l.color), alphaVal);
      circle(l.relX, l.relY, l.size);
    }

    // Radiant Star Topper
    this.drawStar(0, -this.h - 10, 16, 32, 5);

    pop();
  }

  drawStar(x, y, radius1, radius2, npoints) {
    push();
    translate(x, y);
    
    // Star Pulse Glow
    let glowSize = radius2 * 1.8 + sin(frameCount * 0.05) * 8;
    fill(255, 215, 0, 40);
    circle(0, 0, glowSize * 1.8);
    fill(255, 235, 120, 80);
    circle(0, 0, glowSize);

    // Star Shape
    let angle = TWO_PI / npoints;
    let halfAngle = angle / 2.0;
    fill(255, 235, 150);
    stroke(255, 255, 255, 200);
    strokeWeight(1.5);
    beginShape();
    for (let a = -PI / 2; a < TWO_PI - PI / 2; a += angle) {
      let sx = cos(a) * radius2;
      let sy = sin(a) * radius2;
      vertex(sx, sy);
      sx = cos(a + halfAngle) * radius1;
      sy = sin(a + halfAngle) * radius1;
      vertex(sx, sy);
    }
    endShape(CLOSE);
    pop();
  }
}

/* ===================================================
   MODULE: Sparkles & Firework Explosion Particle
   =================================================== */
class Sparkle {
  constructor(x, y, c) {
    this.x = x;
    this.y = y;
    this.color = c;
    let angle = random(TWO_PI);
    let speed = random(1.5, 7);
    this.vx = cos(angle) * speed;
    this.vy = sin(angle) * speed;
    this.life = 255;
    this.decay = random(4, 8);
    this.size = random(3, 7);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.1; // gravity
    this.life -= this.decay;
  }

  display() {
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.life);
    circle(this.x, this.y, this.size);
  }

  isDead() {
    return this.life <= 0;
  }
}

/* ===================================================
   MODULE: Web Audio API Festive Chimes Synthesizer
   =================================================== */
function playRandomChime() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    let note = random(CHIME_NOTES);
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, audioCtx.currentTime);

    // Soft chime envelope
    gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 1.25);
  } catch (e) {
    console.log("Audio play error:", e);
  }
}

/* ===================================================
   MODULE: UI Events & Modal Handler
   =================================================== */
function setupUI() {
  const btnSound = document.getElementById("btn-sound");
  const soundIcon = document.getElementById("sound-icon");
  const btnMessage = document.getElementById("btn-message");
  const modal = document.getElementById("message-modal");
  const btnCloseModal = document.getElementById("btn-close-modal");
  const btnSaveMessage = document.getElementById("btn-save-message");
  const inputGreeting = document.getElementById("input-greeting");
  const inputSubtext = document.getElementById("input-subtext");

  btnSound.addEventListener("click", () => {
    isSoundOn = !isSoundOn;
    if (isSoundOn) {
      soundIcon.textContent = "🔔";
      btnSound.childNodes[1].nodeValue = " Music: On";
      playRandomChime();
    } else {
      soundIcon.textContent = "🎵";
      btnSound.childNodes[1].nodeValue = " Music: Off";
    }
  });

  btnMessage.addEventListener("click", () => {
    modal.classList.add("active");
  });

  btnCloseModal.addEventListener("click", () => {
    modal.classList.remove("active");
  });

  btnSaveMessage.addEventListener("click", () => {
    if (inputGreeting.value.trim() !== "") {
      mainGreeting = inputGreeting.value.trim();
    }
    if (inputSubtext.value.trim() !== "") {
      subGreeting = inputSubtext.value.trim();
    }
    modal.classList.remove("active");
    
    // Trigger festive spark burst in center
    for (let i = 0; i < 40; i++) {
      sparkles.push(new Sparkle(width / 2, height / 3, color(255, 215, 0)));
    }
    if (isSoundOn) playRandomChime();
  });
}
