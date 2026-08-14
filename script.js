const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const highScoreText = document.getElementById("highScore");
const livesText = document.getElementById("lives");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen");

const finalScore = document.getElementById("finalScore");
const finalHighScore = document.getElementById("finalHighScore");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const resumeBtn = document.getElementById("resumeBtn");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const pauseBtn = document.getElementById("pauseBtn");

let W;
let H;

function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);


// =============================
// GAME VARIABLES
// =============================

let gameRunning = false;
let paused = false;

let score = 0;
let lives = 3;

let highScore = Number(localStorage.getItem("cyberRunnerHighScore")) || 0;

highScoreText.textContent = highScore;

let speed = 5;
let spawnTimer = 0;
let coinTimer = 0;

let keys = {
    left: false,
    right: false
};


// =============================
// PLAYER
// =============================

const player = {
    x: 0,
    y: 0,
    width: 45,
    height: 55,
    speed: 7,
    invincible: 0
};

function resetPlayer() {
    player.x = W / 2 - player.width / 2;
    player.y = H - 145;
    player.invincible = 0;
}


// =============================
// OBJECTS
// =============================

let obstacles = [];
let coins = [];
let particles = [];


// =============================
// START GAME
// =============================

function startGame() {

    score = 0;
    lives = 3;

    speed = 5;
    spawnTimer = 0;
    coinTimer = 0;

    obstacles = [];
    coins = [];
    particles = [];

    gameRunning = true;
    paused = false;

    resetPlayer();

    scoreText.textContent = score;
    livesText.textContent = lives;

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");

    requestAnimationFrame(gameLoop);
}


// =============================
// OBSTACLE
// =============================

function spawnObstacle() {

    const width = 35 + Math.random() * 35;

    obstacles.push({
        x: Math.random() * (W - width),
        y: -80,
        width: width,
        height: 35 + Math.random() * 35,
        speed: speed + Math.random() * 2,
        rotation: 0
    });
}


// =============================
// COIN
// =============================

function spawnCoin() {

    coins.push({
        x: 20 + Math.random() * (W - 40),
        y: -30,
        radius: 12,
        speed: speed,
        rotation: 0
    });
}


// =============================
// PARTICLES
// =============================

function createParticles(x, y) {

    for (let i = 0; i < 12; i++) {

        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 30
        });
    }
}


// =============================
// COLLISION
// =============================

function collision(a, b) {

    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}


// =============================
// PLAYER DRAW
// =============================

function drawPlayer() {

    if (player.invincible > 0) {

        if (Math.floor(player.invincible / 5) % 2 === 0) {
            return;
        }
    }

    ctx.save();

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00ffff";

    // Body
    ctx.fillStyle = "#00ffff";

    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.closePath();

    ctx.fill();

    // Center
    ctx.fillStyle = "#07142b";

    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y + 10);
    ctx.lineTo(player.x + player.width - 12, player.y + player.height - 10);
    ctx.lineTo(player.x + 12, player.y + player.height - 10);
    ctx.closePath();

    ctx.fill();

    ctx.restore();
}


// =============================
// OBSTACLE DRAW
// =============================

function drawObstacle(obstacle) {

    ctx.save();

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ff0055";

    ctx.fillStyle = "#ff174f";

    ctx.fillRect(
        obstacle.x,
        obstacle.y,
        obstacle.width,
        obstacle.height
    );

    ctx.fillStyle = "#27000e";

    ctx.fillRect(
        obstacle.x + 6,
        obstacle.y + 6,
        obstacle.width - 12,
        obstacle.height - 12
    );

    ctx.restore();
}


// =============================
// COIN DRAW
// =============================

function drawCoin(coin) {

    ctx.save();

    ctx.translate(
        coin.x,
        coin.y
    );

    ctx.rotate(coin.rotation);

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ffff00";

    ctx.strokeStyle = "#ffff00";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(
        0,
        0,
        coin.radius,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.fillStyle = "#ffff00";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText("$", 0, 1);

    ctx.restore();
}


// =============================
// PARTICLES DRAW
// =============================

function drawParticles() {

    particles.forEach(p => {

        ctx.globalAlpha = p.life / 30;

        ctx.fillStyle = "#00ffff";

        ctx.fillRect(
            p.x,
            p.y,
            4,
            4
        );
    });

    ctx.globalAlpha = 1;
}


// =============================
// BACKGROUND
// =============================

function drawBackground() {

    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = "rgba(0,255,255,0.08)";
    ctx.lineWidth = 1;

    const gridSize = 45;

    for (let x = 0; x < W; x += gridSize) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
    }

    for (let y = 0; y < H; y += gridSize) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }

    // Road
    ctx.strokeStyle = "rgba(0,255,255,0.3)";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(W * 0.1, 0);
    ctx.lineTo(W * 0.1, H);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W * 0.9, 0);
    ctx.lineTo(W * 0.9, H);
    ctx.stroke();
}


// =============================
// UPDATE GAME
// =============================

function update() {

    if (!gameRunning || paused) {
        return;
    }

    // Player movement

    if (keys.left) {
        player.x -= player.speed;
    }

    if (keys.right) {
        player.x += player.speed;
    }

    // Keep player inside screen

    if (player.x < W * 0.1) {
        player.x = W * 0.1;
    }

    if (player.x + player.width > W * 0.9) {
        player.x = W * 0.9 - player.width;
    }


    // Difficulty

    speed += 0.0008;

    // Obstacles

    spawnTimer++;

    if (spawnTimer > Math.max(25, 70 - speed * 3)) {

        spawnObstacle();

        spawnTimer = 0;
    }

    // Coins

    coinTimer++;

    if (coinTimer > 100) {

        spawnCoin();

        coinTimer = 0;
    }


    // Update obstacles

    for (let i = obstacles.length - 1; i >= 0; i--) {

        const obstacle = obstacles[i];

        obstacle.y += obstacle.speed;
        obstacle.rotation += 0.03;


        // Collision

        if (
            player.invincible <= 0 &&
            collision(player, obstacle)
        ) {

            createParticles(
                player.x + player.width / 2,
                player.y + player.height / 2
            );

            obstacles.splice(i, 1);

            lives--;

            livesText.textContent = lives;

            player.invincible = 100;

            if (lives <= 0) {
                endGame();
                return;
            }

            continue;
        }


        // Remove

        if (obstacle.y > H + 100) {

            obstacles.splice(i, 1);

            score += 1;

            scoreText.textContent = score;
        }
    }


    // Update coins

    for (let i = coins.length - 1; i >= 0; i--) {

        const coin = coins[i];

        coin.y += coin.speed;
        coin.rotation += 0.08;


        const coinBox = {
            x: coin.x - coin.radius,
            y: coin.y - coin.radius,
            width: coin.radius * 2,
            height: coin.radius * 2
        };


        if (collision(player, coinBox)) {

            score += 10;

            scoreText.textContent = score;

            createParticles(
                coin.x,
                coin.y
            );

            coins.splice(i, 1);

            continue;
        }


        if (coin.y > H + 50) {
            coins.splice(i, 1);
        }
    }


    // Particles

    for (let i = particles.length - 1; i >= 0; i--) {

        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        p.life--;

        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }


    if (player.invincible > 0) {
        player.invincible--;
    }
}


// =============================
// DRAW
// =============================

function draw() {

    drawBackground();

    coins.forEach(drawCoin);

    obstacles.forEach(drawObstacle);

    drawParticles();

    drawPlayer();
}


// =============================
// GAME LOOP
// =============================

function gameLoop() {

    if (!gameRunning) {
        return;
    }

    update();
    draw();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}


// =============================
// GAME OVER
// =============================

function endGame() {

    gameRunning = false;

    if (score > highScore) {

        highScore = score;

        localStorage.setItem(
            "cyberRunnerHighScore",
            highScore
        );
    }

    finalScore.textContent = score;
    finalHighScore.textContent = highScore;

    highScoreText.textContent = highScore;

    gameOverScreen.classList.remove("hidden");
}


// =============================
// PAUSE
// =============================

function togglePause() {

    if (!gameRunning) {
        return;
    }

    paused = !paused;

    if (paused) {

        pauseScreen.classList.remove("hidden");

    } else {

        pauseScreen.classList.add("hidden");

        requestAnimationFrame(gameLoop);
    }
}


// =============================
// KEYBOARD CONTROLS
// =============================

document.addEventListener("keydown", e => {

    if (
        e.key === "ArrowLeft" ||
        e.key.toLowerCase() === "a"
    ) {
        keys.left = true;
    }

    if (
        e.key === "ArrowRight" ||
        e.key.toLowerCase() === "d"
    ) {
        keys.right = true;
    }

    if (e.key === " ") {
        togglePause();
    }
});


document.addEventListener("keyup", e => {

    if (
        e.key === "ArrowLeft" ||
        e.key.toLowerCase() === "a"
    ) {
        keys.left = false;
    }

    if (
        e.key === "ArrowRight" ||
        e.key.toLowerCase() === "d"
    ) {
        keys.right = false;
    }
});


// =============================
// MOBILE CONTROLS
// =============================

function holdButton(button, direction) {

    button.addEventListener("touchstart", e => {

        e.preventDefault();

        keys[direction] = true;

    }, { passive: false });


    button.addEventListener("touchend", e => {

        e.preventDefault();

        keys[direction] = false;

    }, { passive: false });


    button.addEventListener("mousedown", () => {

        keys[direction] = true;

    });


    button.addEventListener("mouseup", () => {

        keys[direction] = false;

    });


    button.addEventListener("mouseleave", () => {

        keys[direction] = false;

    });
}


holdButton(leftBtn, "left");
holdButton(rightBtn, "right");


// =============================
// BUTTONS
// =============================

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", startGame);

pauseBtn.addEventListener("click", togglePause);

resumeBtn.addEventListener("click", togglePause);


// Prevent scrolling while playing

document.addEventListener("touchmove", e => {

    if (gameRunning) {
        e.preventDefault();
    }

}, { passive: false });