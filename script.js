const canvas = document.getElementById("gameCanvas");
const overlay = document.getElementById("overlay");
const restartButton = document.getElementById("restartButton");
const highScoreLabel = document.getElementById("highScore");
const gameContainer = document.querySelector(".game-container");

const logicalWidth = 480;
const logicalHeight = 640;
const dpr = Math.max(window.devicePixelRatio || 1, 1);
canvas.width = logicalWidth * dpr;
canvas.height = logicalHeight * dpr;
canvas.style.width = "100%";
canvas.style.height = "auto";
const ctx = canvas.getContext("2d");
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

const width = logicalWidth;
const height = logicalHeight;

const gravity = 0.45;
const jumpVelocity = -9;
const pipeSpeed = 2.6;
const pipeGap = 150;
const pipeWidth = 80;

let bird;
let pipes;
let frameCount;
let score;
let highScore;
let running;
let started;

function resetGame() {
  bird = {
    x: width * 0.22,
    y: height * 0.45,
    radius: 18,
    velocity: 0,
  };

  pipes = [];
  frameCount = 0;
  score = 0;
  running = true;
  started = false;
  overlay.style.display = "flex";
  overlay.querySelector("p").textContent = "Press Space or click/tap to start";
  updateHighScore();
}

function updateHighScore() {
  highScore = Math.max(highScore || 0, score);
  highScoreLabel.textContent = `Best: ${highScore}`;
}

function spawnPipe() {
  const topHeight = 80 + Math.random() * (height - pipeGap - 180);
  pipes.push({ x: width, y: 0, height: topHeight });
  pipes.push({ x: width, y: topHeight + pipeGap, height: height - topHeight - pipeGap });
}

function drawBackground() {
  ctx.fillStyle = "#70c5ce";
  ctx.fillRect(0, 0, width, height);
}

function drawBird() {
  ctx.fillStyle = "#ffe500";
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#333";
  ctx.beginPath();
  ctx.arc(bird.x + 5, bird.y - 5, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipes() {
  ctx.fillStyle = "#3b8b2e";
  for (const pipe of pipes) {
    ctx.fillRect(pipe.x, pipe.y, pipeWidth, pipe.height);
  }
}

function drawScore() {
  ctx.fillStyle = "#fff";
  ctx.font = "bold 44px Arial";
  ctx.textAlign = "center";
  ctx.fillText(score, width * 0.5, 72);
}

function handleInput() {
  bird.velocity = jumpVelocity;
  if (!started) {
    started = true;
    overlay.style.display = "none";
  }
}

function checkCollision(pipe) {
  const birdRect = {
    left: bird.x - bird.radius,
    right: bird.x + bird.radius,
    top: bird.y - bird.radius,
    bottom: bird.y + bird.radius,
  };

  const pipeRect = {
    left: pipe.x,
    right: pipe.x + pipeWidth,
    top: pipe.y,
    bottom: pipe.y + pipe.height,
  };

  return !(
    birdRect.right < pipeRect.left ||
    birdRect.left > pipeRect.right ||
    birdRect.bottom < pipeRect.top ||
    birdRect.top > pipeRect.bottom
  );
}

function update() {
  if (!running) return;

  if (started) {
    bird.velocity += gravity;
    bird.y += bird.velocity;

    if (bird.y + bird.radius > height || bird.y - bird.radius < 0) {
      gameOver();
      return;
    }

    if (frameCount % 100 === 0) {
      spawnPipe();
    }

    for (const pipe of pipes) {
      pipe.x -= pipeSpeed;
    }

    if (pipes.length && pipes[0].x + pipeWidth < 0) {
      pipes.splice(0, 2);
    }

    for (let i = 0; i < pipes.length; i += 2) {
      const topPipe = pipes[i];
      const bottomPipe = pipes[i + 1];

      if (checkCollision(topPipe) || checkCollision(bottomPipe)) {
        gameOver();
        return;
      }

      if (!topPipe.passed && topPipe.x + pipeWidth < bird.x) {
        topPipe.passed = true;
        score += 1;
        updateHighScore();
      }
    }

    frameCount += 1;
  }
}

function draw() {
  drawBackground();
  drawPipes();
  drawBird();
  if (started) {
    drawScore();
  }
}

function gameLoop() {
  update();
  draw();
  if (running) {
    requestAnimationFrame(gameLoop);
  }
}

function gameOver() {
  running = false;
  updateHighScore();
  overlay.style.display = "flex";
  overlay.querySelector("p").textContent = `Game over! Score: ${score}`;
}

function handleTapInput(event) {
  const isRestartButton = event.target.closest("#restartButton");
  if (isRestartButton) return;
  event.preventDefault();
  handleInput();
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    handleInput();
  }
});

if (window.PointerEvent) {
  gameContainer.addEventListener("pointerdown", handleTapInput);
} else {
  gameContainer.addEventListener("touchstart", handleTapInput, { passive: false });
}

restartButton.addEventListener("click", () => {
  resetGame();
  requestAnimationFrame(gameLoop);
});

resetGame();
requestAnimationFrame(gameLoop);
