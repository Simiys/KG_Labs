const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const algorithmSelect = document.getElementById('algorithm');
const drawButton = document.getElementById('drawButton');

const width = canvas.width;
const height = canvas.height;
const gridSize = 20;

let points = [];

function drawGrid() {
  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = '#ddd';
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();
}

function toGrid(x, y) {
  return { gx: Math.round(x / gridSize), gy: Math.round(y / gridSize) };
}

function toCanvas(gx, gy) {
  return { x: gx * gridSize, y: gy * gridSize };
}

function drawPixel(gx, gy, color = 'blue') {
  const { x, y } = toCanvas(gx, gy);
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - 2, 4, 4);
}

// Алгоритмы

// Пошаговый
function stepLine(x0, y0, x1, y1) {
  let dx = x1 - x0;
  let dy = y1 - y0;
  let steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i++) {
    let x = Math.round(x0 + (dx * i) / steps);
    let y = Math.round(y0 + (dy * i) / steps);
    drawPixel(x, y);
  }
}

// DDA
function ddaLine(x0, y0, x1, y1) {
  let dx = x1 - x0;
  let dy = y1 - y0;
  let steps = Math.max(Math.abs(dx), Math.abs(dy));
  let xInc = dx / steps;
  let yInc = dy / steps;
  let x = x0,
    y = y0;
  for (let i = 0; i <= steps; i++) {
    drawPixel(Math.round(x), Math.round(y));
    x += xInc;
    y += yInc;
  }
}

// Брезенхем (отрезок)
function bresenhamLine(x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0),
    sx = x0 < x1 ? 1 : -1;
  let dy = -Math.abs(y1 - y0),
    sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  while (true) {
    drawPixel(x0, y0);
    if (x0 === x1 && y0 === y1) break;
    let e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

// Брезенхем (окружность)
function bresenhamCircle(x0, y0, r) {
  let x = 0,
    y = r;
  let d = 3 - 2 * r;
  while (x <= y) {
    [
      [x0 + x, y0 + y],
      [x0 - x, y0 + y],
      [x0 + x, y0 - y],
      [x0 - x, y0 - y],
      [x0 + y, y0 + x],
      [x0 - y, y0 + x],
      [x0 + y, y0 - x],
      [x0 - y, y0 - x]
    ].forEach((p) => drawPixel(p[0], p[1]));
    if (d < 0) d += 4 * x + 6;
    else {
      d += 4 * (x - y) + 10;
      y--;
    }
    x++;
  }
}

// Обработка кликов мышью
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const { gx, gy } = toGrid(x, y);

  points.push({ gx, gy });
  drawPixel(gx, gy, 'red');

  let alg = algorithmSelect.value;

  // Линии: нужно 2 точки
  if (
    (alg === 'step' || alg === 'dda' || alg === 'bresenham') &&
    points.length === 2
  ) {
    const [p0, p1] = points;
    const start = performance.now();
    if (alg === 'step') stepLine(p0.gx, p0.gy, p1.gx, p1.gy);
    if (alg === 'dda') ddaLine(p0.gx, p0.gy, p1.gx, p1.gy);
    if (alg === 'bresenham') bresenhamLine(p0.gx, p0.gy, p1.gx, p1.gy);
    const end = performance.now();
    points = [];
  }

  // Окружность: центр + радиус (вторая точка определяет радиус)
  if (alg === 'bresenhamCircle' && points.length === 2) {
    const [center, edge] = points;
    const r = Math.round(
      Math.sqrt(
        Math.pow(edge.gx - center.gx, 2) + Math.pow(edge.gy - center.gy, 2)
      )
    );
    const start = performance.now();
    bresenhamCircle(center.gx, center.gy, r);
    const end = performance.now();
    points = [];
  }
});

// Кнопка для очистки
drawButton.addEventListener('click', () => {
  drawGrid();
  points = [];
});

drawGrid();
