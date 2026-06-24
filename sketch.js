let cols, rows;
let waveA, waveB;
let damping = 0.998;
let speed = 0.35;
let boundary = 'fixed';
let meshSize = 72;
let angleX = -PI / 6;
let angleY = PI / 4;
let zoom = 1.1;
let lastMouseX = 0;
let lastMouseY = 0;
let isDragging = false;

function setup() {
  const container = select('#canvas-container');
  const p5Canvas = createCanvas(container.width, container.height, WEBGL);
  p5Canvas.parent('canvas-container');
  pixelDensity(1);
  initWave();
  setupControls();
}

function windowResized() {
  const container = select('#canvas-container');
  resizeCanvas(container.width, container.height);
}

function initWave() {
  cols = meshSize;
  rows = meshSize;
  waveA = Array.from({ length: cols }, () => Array(rows).fill(0));
  waveB = Array.from({ length: cols }, () => Array(rows).fill(0));
  const mid = floor(cols / 2);
  for (let i = mid - 2; i <= mid + 2; i++) {
    for (let j = mid - 2; j <= mid + 2; j++) {
      waveA[i][j] = sin((i + j) * 0.5) * 1.4;
    }
  }
}

function setupControls() {
  select('#boundarySelect').changed(() => {
    boundary = select('#boundarySelect').value();
  });

  select('#pauseButton').mousePressed(() => {
    const button = select('#pauseButton');
    if (isLooping()) {
      noLoop();
      button.html('再生');
    } else {
      loop();
      button.html('停止');
    }
  });

  select('#resetButton').mousePressed(() => {
    initWave();
  });

  select('#pulseButton').mousePressed(() => {
    addPulse(cols / 2, rows / 2);
  });

  select('#speedSlider').input(() => {
    speed = parseFloat(select('#speedSlider').value());
    select('#speedValue').html(speed.toFixed(2));
  });

  select('#dampingSlider').input(() => {
    damping = parseFloat(select('#dampingSlider').value());
    select('#dampingValue').html(damping.toFixed(3));
  });

  select('#meshSlider').input(() => {
    meshSize = parseInt(select('#meshSlider').value());
    select('#meshValue').html(meshSize);
    initWave();
  });
}

function addPulse(ci, ri) {
  const c = floor(ci);
  const r = floor(ri);
  for (let i = c - 2; i <= c + 2; i++) {
    for (let j = r - 2; j <= r + 2; j++) {
      if (i >= 0 && i < cols && j >= 0 && j < rows) {
        waveA[i][j] = 2 * exp(-((i - c) ** 2 + (j - r) ** 2) / 4);
      }
    }
  }
}

function mousePressed() {
  if (mouseButton === LEFT && !isDragging && mouseY > 0) {
    const x = map(mouseX, 0, width, -1, 1);
    const y = map(mouseY, 0, height, -1, 1);
    const ci = map(x, -1, 1, 0, cols - 1);
    const ri = map(y, 1, -1, 0, rows - 1);
    addPulse(ci, ri);
  }
  lastMouseX = mouseX;
  lastMouseY = mouseY;
  isDragging = true;
}

function mouseReleased() {
  isDragging = false;
}

function mouseDragged() {
  const dx = mouseX - lastMouseX;
  const dy = mouseY - lastMouseY;
  if (abs(dx) > 0 || abs(dy) > 0) {
    angleY += dx * 0.01;
    angleX += dy * 0.01;
    angleX = constrain(angleX, -PI / 2.2, PI / 2.2);
  }
  lastMouseX = mouseX;
  lastMouseY = mouseY;
}

function mouseWheel(event) {
  zoom *= event.delta > 0 ? 0.95 : 1.05;
  zoom = constrain(zoom, 0.4, 2.0);
  return false;
}

function draw() {
  background(10);
  orbitControl();
  noStroke();
  directionalLight(255, 255, 255, -0.3, -0.5, -1);
  ambientLight(60);
  push();
  translate(0, 20, 0);
  rotateX(angleX);
  rotateY(angleY);
  scale(zoom);
  drawSurface();
  pop();
  updateWave();
}

function drawSurface() {
  const step = 420 / max(cols - 1, rows - 1);
  const half = step * (cols - 1) / 2;
  stroke(200, 220, 255, 180);
  fill(35, 90, 190, 150);
  for (let x = 0; x < cols - 1; x++) {
    beginShape(TRIANGLE_STRIP);
    for (let y = 0; y < rows; y++) {
      const vx = x * step - half;
      const vy = y * step - half;
      const vzA = waveA[x][y] * 18;
      vertex(vx, vzA, vy);
      const vzB = waveA[x + 1][y] * 18;
      vertex(vx + step, vzB, vy);
    }
    endShape();
  }
}

function updateWave() {
  for (let x = 1; x < cols - 1; x++) {
    for (let y = 1; y < rows - 1; y++) {
      waveB[x][y] = (waveA[x - 1][y] + waveA[x + 1][y] + waveA[x][y - 1] + waveA[x][y + 1]) / 2 - waveB[x][y];
      waveB[x][y] *= damping;
      waveB[x][y] *= speed;
    }
  }
  if (boundary === 'fixed') {
    applyFixedBoundary();
  } else {
    applyFreeBoundary();
  }
  const temp = waveA;
  waveA = waveB;
  waveB = temp;
}

function applyFixedBoundary() {
  for (let i = 0; i < cols; i++) {
    waveB[i][0] = 0;
    waveB[i][rows - 1] = 0;
  }
  for (let j = 0; j < rows; j++) {
    waveB[0][j] = 0;
    waveB[cols - 1][j] = 0;
  }
}

function applyFreeBoundary() {
  for (let i = 0; i < cols; i++) {
    waveB[i][0] = waveB[i][1];
    waveB[i][rows - 1] = waveB[i][rows - 2];
  }
  for (let j = 0; j < rows; j++) {
    waveB[0][j] = waveB[1][j];
    waveB[cols - 1][j] = waveB[cols - 2][j];
  }
}
