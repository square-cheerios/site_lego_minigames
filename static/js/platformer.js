const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelNumberText = document.getElementById("level-number");
const pieceCountText = document.getElementById("piece-count");
const pieceGoalText = document.getElementById("piece-goal");
const livesCountText = document.getElementById("lives-count");
const messageBox = document.getElementById("platformer-message");

let keys = {};
let currentLevelIndex = 0;
let lives = 3;
let collectedPieces = 0;
let gamePaused = false;

const BASE = "/static/assets/pixel_adventure/Free/";

const images = {
    backgrounds: [],
    terrain: new Image(),

    playerIdle: new Image(),
    playerRun: new Image(),
    playerJump: new Image(),
    playerFall: new Image(),

    legoPiece: new Image(),

    saw: new Image(),
    spikes: new Image(),
    fire: new Image(),
    movingPlatform: new Image()
};

let processedLegoPiece = null;

const backgroundFiles = [
    "Blue.png",
    "Green.png",
    "Pink.png",
    "Purple.png",
    "Brown.png"
];

for (let i = 0; i < backgroundFiles.length; i++) {
    let backgroundImage = new Image();
    backgroundImage.src = BASE + "Background/" + backgroundFiles[i];
    images.backgrounds.push(backgroundImage);
}

images.terrain.src = BASE + "Terrain/Terrain%20(16x16).png";

images.playerIdle.src = BASE + "Main%20Characters/Ninja%20Frog/Idle%20(32x32).png";
images.playerRun.src = BASE + "Main%20Characters/Ninja%20Frog/Run%20(32x32).png";
images.playerJump.src = BASE + "Main%20Characters/Ninja%20Frog/Jump%20(32x32).png";
images.playerFall.src = BASE + "Main%20Characters/Ninja%20Frog/Fall%20(32x32).png";

images.legoPiece.src = "/static/images/platformer/lego_piece.png";
images.legoPiece.onload = function () {
    processedLegoPiece = removeDarkBackground(images.legoPiece);
};

images.saw.src = BASE + "Traps/Saw/On%20(38x38).png";
images.spikes.src = BASE + "Traps/Spikes/Idle.png";
images.fire.src = BASE + "Traps/Fire/On%20(16x32).png";
images.movingPlatform.src = BASE + "Traps/Platforms/Brown%20On%20(32x8).png";

const player = {
    x: 60,
    y: 350,
    width: 42,
    height: 42,
    speed: 4,
    velocityY: 0,
    jumping: false,
    facingRight: true,
    invincibleTimer: 0
};

const gravity = 0.55;
const jumpPower = -12;
const tileSize = 32;

let platforms = [];
let pieces = [];
let traps = [];

const levels = [
    {
        goal: 3,
        message: "Level 1: collect 3 LEGO pieces. Watch the spikes.",
        startX: 60,
        startY: 350,
        backgroundColor: "#9ed8ff",
        platforms: [
            ground(0, 450, 900, 50),
            solid(170, 370, 155, 28),
            solid(420, 315, 150, 28),
            solid(665, 255, 150, 28)
        ],
        pieces: [
            piece(215, 325),
            piece(465, 270),
            piece(710, 210)
        ],
        traps: [
            spike(335, 428, 64, 16),
            spike(590, 428, 64, 16),
            saw(705, 385, 44, 44, "x", 660, 780, 1.1)
        ]
    },
    {
        goal: 4,
        message: "Level 2: moving platforms and better trap timing.",
        startX: 55,
        startY: 350,
        backgroundColor: "#bde0fe",
        platforms: [
            ground(0, 450, 900, 50),
            solid(110, 375, 130, 28),
            moving(300, 330, 130, 18, "x", 275, 430, 1.45),
            solid(555, 270, 130, 28),
            solid(735, 215, 120, 28)
        ],
        pieces: [
            piece(145, 330),
            piece(350, 285),
            piece(595, 225),
            piece(775, 170)
        ],
        traps: [
            spike(250, 428, 64, 16),
            saw(455, 396, 44, 44, "x", 455, 560, 1.45),
            spike(585, 248, 64, 16),
            fire(710, 418, 32, 32)
        ]
    },
    {
        goal: 5,
        message: "Level 3: saw blades force you to time your jumps.",
        startX: 55,
        startY: 350,
        backgroundColor: "#dff5ff",
        platforms: [
            ground(0, 450, 900, 50),
            solid(95, 375, 120, 28),
            solid(285, 320, 120, 28),
            moving(470, 300, 130, 18, "y", 245, 335, 1.15),
            solid(670, 235, 130, 28),
            solid(350, 185, 130, 28)
        ],
        pieces: [
            piece(130, 330),
            piece(320, 275),
            piece(520, 250),
            piece(710, 190),
            piece(395, 140)
        ],
        traps: [
            saw(230, 398, 44, 44, "x", 220, 370, 1.7),
            spike(420, 428, 64, 16),
            saw(610, 355, 44, 44, "y", 305, 405, 1.45),
            spike(700, 213, 64, 16),
            fire(805, 418, 32, 32)
        ]
    },
    {
        goal: 6,
        message: "Level 4: tighter jumps, fire traps and moving platforms.",
        startX: 55,
        startY: 350,
        backgroundColor: "#caffbf",
        platforms: [
            ground(0, 450, 900, 50),
            solid(95, 385, 105, 28),
            moving(245, 340, 115, 18, "x", 220, 395, 1.75),
            solid(430, 295, 110, 28),
            moving(585, 245, 125, 18, "y", 205, 310, 1.25),
            solid(755, 180, 105, 28),
            solid(355, 160, 120, 28)
        ],
        pieces: [
            piece(125, 340),
            piece(285, 295),
            piece(460, 250),
            piece(630, 200),
            piece(790, 135),
            piece(395, 115)
        ],
        traps: [
            fire(215, 418, 32, 32),
            spike(330, 428, 64, 16),
            saw(545, 395, 44, 44, "x", 500, 670, 1.85),
            spike(445, 273, 64, 16),
            fire(705, 418, 32, 32),
            saw(760, 300, 44, 44, "y", 240, 390, 1.35)
        ]
    },
    {
        goal: 7,
        message: "Level 5: final LEGO gauntlet. Timing matters.",
        startX: 55,
        startY: 350,
        backgroundColor: "#ffd6a5",
        platforms: [
            ground(0, 450, 900, 50),
            solid(90, 385, 95, 28),
            moving(220, 345, 105, 18, "x", 200, 365, 1.95),
            solid(375, 300, 100, 28),
            moving(525, 260, 115, 18, "y", 215, 320, 1.4),
            solid(675, 210, 100, 28),
            moving(785, 155, 95, 18, "x", 730, 805, 1.35),
            solid(370, 145, 120, 28)
        ],
        pieces: [
            piece(118, 340),
            piece(255, 300),
            piece(405, 255),
            piece(565, 215),
            piece(705, 165),
            piece(810, 110),
            piece(410, 100)
        ],
        traps: [
            saw(195, 396, 44, 44, "x", 185, 325, 2.0),
            spike(335, 428, 64, 16),
            fire(470, 418, 32, 32),
            saw(630, 355, 44, 44, "y", 295, 415, 1.75),
            spike(695, 188, 64, 16),
            fire(825, 418, 32, 32),
            saw(500, 155, 44, 44, "x", 500, 620, 1.45)
        ]
    }
];

function ground(x, y, width, height) {
    return {
        x: x,
        y: y,
        width: width,
        height: height,
        type: "ground",
        solid: true,
        dx: 0,
        dy: 0
    };
}

function solid(x, y, width, height) {
    return {
        x: x,
        y: y,
        width: width,
        height: height,
        type: "solid",
        solid: true,
        dx: 0,
        dy: 0
    };
}

function moving(x, y, width, height, axis, min, max, speed) {
    return {
        x: x,
        y: y,
        width: width,
        height: height,
        type: "moving",
        solid: true,
        axis: axis,
        min: min,
        max: max,
        speed: speed,
        direction: 1,
        dx: 0,
        dy: 0
    };
}

function piece(x, y) {
    return {
        x: x,
        y: y,
        width: 30,
        height: 30,
        collected: false
    };
}

function spike(x, y, width, height) {
    return {
        x: x,
        y: y,
        width: width,
        height: height + 6,
        type: "spike"
    };
}

function saw(x, y, width, height, axis, min, max, speed) {
    return {
        x: x,
        y: y,
        width: width,
        height: height,
        type: "saw",
        axis: axis,
        min: min,
        max: max,
        speed: speed,
        direction: 1,
        dx: 0,
        dy: 0
    };
}

function fire(x, y, width, height) {
    return {
        x: x,
        y: y,
        width: width,
        height: height,
        type: "fire"
    };
}

document.addEventListener("keydown", function (event) {
    keys[event.key] = true;

    if (event.key === " " || event.key === "ArrowUp") {
        event.preventDefault();
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key] = false;
});

function loadLevel(index) {
    const level = levels[index];

    player.x = level.startX;
    player.y = level.startY;
    player.velocityY = 0;
    player.jumping = false;
    player.invincibleTimer = 0;
    player.facingRight = true;

    collectedPieces = 0;
    platforms = JSON.parse(JSON.stringify(level.platforms));
    pieces = JSON.parse(JSON.stringify(level.pieces));
    traps = JSON.parse(JSON.stringify(level.traps));

    gamePaused = false;
    updateHud();

    messageBox.innerText = level.message;
}

function updateHud() {
    const level = levels[currentLevelIndex];

    levelNumberText.innerText = currentLevelIndex + 1;
    pieceCountText.innerText = collectedPieces;
    pieceGoalText.innerText = level.goal;
    livesCountText.innerText = lives;
}

function updateMovingObjects() {
    if (gamePaused) {
        return;
    }

    for (let i = 0; i < platforms.length; i++) {
        const platform = platforms[i];

        platform.dx = 0;
        platform.dy = 0;

        if (platform.type !== "moving") {
            continue;
        }

        const oldX = platform.x;
        const oldY = platform.y;

        if (platform.axis === "x") {
            platform.x += platform.speed * platform.direction;

            if (platform.x <= platform.min || platform.x >= platform.max) {
                platform.direction *= -1;
                platform.x = Math.max(platform.min, Math.min(platform.x, platform.max));
            }
        } else {
            platform.y += platform.speed * platform.direction;

            if (platform.y <= platform.min || platform.y >= platform.max) {
                platform.direction *= -1;
                platform.y = Math.max(platform.min, Math.min(platform.y, platform.max));
            }
        }

        platform.dx = platform.x - oldX;
        platform.dy = platform.y - oldY;
    }

    for (let i = 0; i < traps.length; i++) {
        const trap = traps[i];

        trap.dx = 0;
        trap.dy = 0;

        if (trap.type !== "saw") {
            continue;
        }

        const oldX = trap.x;
        const oldY = trap.y;

        if (trap.axis === "x") {
            trap.x += trap.speed * trap.direction;

            if (trap.x <= trap.min || trap.x >= trap.max) {
                trap.direction *= -1;
                trap.x = Math.max(trap.min, Math.min(trap.x, trap.max));
            }
        } else {
            trap.y += trap.speed * trap.direction;

            if (trap.y <= trap.min || trap.y >= trap.max) {
                trap.direction *= -1;
                trap.y = Math.max(trap.min, Math.min(trap.y, trap.max));
            }
        }

        trap.dx = trap.x - oldX;
        trap.dy = trap.y - oldY;
    }
}

function updatePlayer() {
    if (gamePaused) {
        return;
    }

    if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
        player.x -= player.speed;
        player.facingRight = false;
    }

    if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
        player.x += player.speed;
        player.facingRight = true;
    }

    if ((keys[" "] || keys["ArrowUp"] || keys["w"] || keys["W"]) && !player.jumping) {
        player.velocityY = jumpPower;
        player.jumping = true;
    }

    player.velocityY += gravity;
    player.y += player.velocityY;

    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    if (player.y > canvas.height + 80) {
        loseLife();
        return;
    }

    if (player.invincibleTimer > 0) {
        player.invincibleTimer--;
    }

    checkPlatformCollision();
    checkPieceCollection();
    checkTrapCollision();
}

function checkPlatformCollision() {
    let landedPlatform = null;

    for (let i = 0; i < platforms.length; i++) {
        const platform = platforms[i];

        const playerBottom = player.y + player.height;
        const playerRight = player.x + player.width;

        const platformTop = platform.y;
        const platformRight = platform.x + platform.width;

        const horizontallyAligned = playerRight > platform.x && player.x < platformRight;
        const fallingDown = player.velocityY >= 0;
        const touchingPlatform = playerBottom >= platformTop && playerBottom <= platformTop + 18;

        if (horizontallyAligned && fallingDown && touchingPlatform) {
            player.y = platformTop - player.height;
            player.velocityY = 0;
            player.jumping = false;
            landedPlatform = platform;
        }
    }

    if (landedPlatform && landedPlatform.type === "moving") {
        player.x += landedPlatform.dx;
        player.y += landedPlatform.dy;
    }
}

function checkPieceCollection() {
    for (let i = 0; i < pieces.length; i++) {
        const currentPiece = pieces[i];

        if (!currentPiece.collected && isColliding(player, currentPiece)) {
            currentPiece.collected = true;
            collectedPieces++;
            updateHud();

            if (collectedPieces >= levels[currentLevelIndex].goal) {
                completeLevel();
            }
        }
    }
}

function checkTrapCollision() {
    if (player.invincibleTimer > 0) {
        return;
    }

    const playerHitbox = shrinkRect(player, 7);

    for (let i = 0; i < traps.length; i++) {
        const trap = traps[i];
        const trapHitbox = shrinkRect(trap, 6);

        if (isColliding(playerHitbox, trapHitbox)) {
            loseLife();
            return;
        }
    }
}

function loseLife() {
    if (gamePaused || player.invincibleTimer > 0) {
        return;
    }

    lives--;
    updateHud();

    if (lives <= 0) {
        gamePaused = true;
        messageBox.innerText = "Game over! Press Restart game to try again.";
    } else {
        messageBox.innerText = "Ouch! You touched a trap.";
        player.x = levels[currentLevelIndex].startX;
        player.y = levels[currentLevelIndex].startY;
        player.velocityY = 0;
        player.jumping = false;
        player.invincibleTimer = 90;
    }
}

function completeLevel() {
    gamePaused = true;

    if (currentLevelIndex < levels.length - 1) {
        messageBox.innerText = "Level complete! Loading next level...";

        setTimeout(function () {
            currentLevelIndex++;
            loadLevel(currentLevelIndex);
        }, 1200);
    } else {
        messageBox.innerText = "You completed all 5 levels! LEGO city is saved!";
    }
}

function isColliding(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

function shrinkRect(rect, amount) {
    return {
        x: rect.x + amount,
        y: rect.y + amount,
        width: rect.width - amount * 2,
        height: rect.height - amount * 2
    };
}

function removeDarkBackground(image) {
    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d");

    tempCanvas.width = image.width;
    tempCanvas.height = image.height;

    tempCtx.drawImage(image, 0, 0);

    const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const red = data[i];
        const green = data[i + 1];
        const blue = data[i + 2];

        const isVeryDark = red < 35 && green < 35 && blue < 35;

        if (isVeryDark) {
            data[i + 3] = 0;
        }
    }

    tempCtx.putImageData(imageData, 0, 0);

    return tempCanvas;
}

function drawBackground() {
    const level = levels[currentLevelIndex];

    ctx.fillStyle = level.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const backgroundImage = images.backgrounds[currentLevelIndex];

    if (backgroundImage && backgroundImage.complete) {
        const pattern = ctx.createPattern(backgroundImage, "repeat");

        if (pattern) {
            ctx.fillStyle = pattern;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }
}

function drawPlatforms() {
    for (let i = 0; i < platforms.length; i++) {
        const platform = platforms[i];

        if (platform.type === "moving") {
            drawMovingPlatform(platform);
        } else {
            drawTerrainPlatform(platform);
        }
    }
}

function drawTerrainPlatform(platform) {
    const cols = Math.ceil(platform.width / tileSize);
    const rows = Math.ceil(platform.height / tileSize);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const drawX = platform.x + col * tileSize;
            const drawY = platform.y + row * tileSize;

            let sx = 96;
            let sy = 0;

            if (row > 0) {
                sx = 96;
                sy = 16;
            }

            if (images.terrain.complete) {
                ctx.drawImage(
                    images.terrain,
                    sx,
                    sy,
                    16,
                    16,
                    drawX,
                    drawY,
                    tileSize,
                    tileSize
                );
            } else {
                ctx.fillStyle = row === 0 ? "#8ac926" : "#8b5a2b";
                ctx.fillRect(drawX, drawY, tileSize, tileSize);
            }
        }
    }
}

function drawMovingPlatform(platform) {
    const frameWidth = 32;
    const frameHeight = 8;
    const frameCount = images.movingPlatform.complete
        ? Math.max(1, Math.floor(images.movingPlatform.width / frameWidth))
        : 1;

    const frame = Math.floor(Date.now() / 120) % frameCount;

    for (let x = platform.x; x < platform.x + platform.width; x += 32) {
        const width = Math.min(32, platform.x + platform.width - x);

        if (images.movingPlatform.complete) {
            ctx.drawImage(
                images.movingPlatform,
                frame * frameWidth,
                0,
                frameWidth,
                frameHeight,
                x,
                platform.y,
                width,
                platform.height
            );
        } else {
            ctx.fillStyle = "#9b5a2e";
            ctx.fillRect(x, platform.y, width, platform.height);
        }
    }
}

function drawPieces() {
    for (let i = 0; i < pieces.length; i++) {
        const currentPiece = pieces[i];

        if (currentPiece.collected) {
            continue;
        }

        if (processedLegoPiece) {
            ctx.drawImage(
                processedLegoPiece,
                currentPiece.x,
                currentPiece.y,
                currentPiece.width,
                currentPiece.height
            );
        } else if (images.legoPiece.complete) {
            ctx.drawImage(
                images.legoPiece,
                currentPiece.x,
                currentPiece.y,
                currentPiece.width,
                currentPiece.height
            );
        } else {
            drawFallbackPiece(currentPiece.x, currentPiece.y, currentPiece.width, currentPiece.height);
        }
    }
}

function drawFallbackPiece(x, y, width, height) {
    ctx.fillStyle = "#ff595e";
    ctx.fillRect(x + 4, y + 10, width - 8, height - 10);

    ctx.fillStyle = "#ff8a5c";
    ctx.fillRect(x + 10, y + 4, 8, 8);
    ctx.fillRect(x + 20, y + 4, 8, 8);
}

function drawTraps() {
    for (let i = 0; i < traps.length; i++) {
        const trap = traps[i];

        if (trap.type === "spike") {
            drawSpike(trap);
        } else if (trap.type === "saw") {
            drawSaw(trap);
        } else if (trap.type === "fire") {
            drawFire(trap);
        }
    }
}

function drawSpike(trap) {
    const count = Math.ceil(trap.width / 32);

    for (let i = 0; i < count; i++) {
        const x = trap.x + i * 32;

        if (images.spikes.complete) {
            ctx.drawImage(
                images.spikes,
                0,
                0,
                16,
                16,
                x,
                trap.y - 6,
                32,
                38
            );
        } else {
            ctx.fillStyle = "#333";
            ctx.beginPath();
            ctx.moveTo(x, trap.y + 32);
            ctx.lineTo(x + 16, trap.y - 6);
            ctx.lineTo(x + 32, trap.y + 32);
            ctx.closePath();
            ctx.fill();
        }
    }
}

function drawSaw(trap) {
    const frameWidth = 38;
    const frameHeight = 38;
    const frameCount = images.saw.complete
        ? Math.max(1, Math.floor(images.saw.width / frameWidth))
        : 1;

    const frame = Math.floor(Date.now() / 65) % frameCount;

    if (images.saw.complete) {
        ctx.drawImage(
            images.saw,
            frame * frameWidth,
            0,
            frameWidth,
            frameHeight,
            trap.x,
            trap.y,
            trap.width,
            trap.height
        );
    } else {
        ctx.fillStyle = "#777";
        ctx.beginPath();
        ctx.arc(trap.x + trap.width / 2, trap.y + trap.height / 2, trap.width / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawFire(trap) {
    const frameWidth = 16;
    const frameHeight = 32;
    const frameCount = images.fire.complete
        ? Math.max(1, Math.floor(images.fire.width / frameWidth))
        : 1;

    const frame = Math.floor(Date.now() / 120) % frameCount;

    if (images.fire.complete) {
        ctx.drawImage(
            images.fire,
            frame * frameWidth,
            0,
            frameWidth,
            frameHeight,
            trap.x,
            trap.y,
            trap.width,
            trap.height
        );
    } else {
        ctx.fillStyle = "#ff595e";
        ctx.fillRect(trap.x, trap.y, trap.width, trap.height);
    }
}

function drawPlayer() {
    let sprite = images.playerIdle;
    let frameCount = 11;

    const movingLeft = keys["ArrowLeft"] || keys["a"] || keys["A"];
    const movingRight = keys["ArrowRight"] || keys["d"] || keys["D"];

    if (player.velocityY > 1) {
        sprite = images.playerFall;
        frameCount = 1;
    } else if (player.jumping) {
        sprite = images.playerJump;
        frameCount = 1;
    } else if (movingLeft || movingRight) {
        sprite = images.playerRun;
        frameCount = 12;
    }

    const frame = Math.floor(Date.now() / 90) % frameCount;
    const sourceX = frame * 32;

    ctx.save();

    if (player.invincibleTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
        ctx.globalAlpha = 0.45;
    }

    if (!player.facingRight) {
        ctx.translate(player.x + player.width, player.y);
        ctx.scale(-1, 1);
        drawPlayerSprite(sprite, sourceX, 0, player.width, player.height);
    } else {
        ctx.translate(player.x, player.y);
        drawPlayerSprite(sprite, sourceX, 0, player.width, player.height);
    }

    ctx.restore();
}

function drawPlayerSprite(sprite, sourceX, sourceY, width, height) {
    if (sprite.complete) {
        ctx.drawImage(sprite, sourceX, sourceY, 32, 32, 0, 0, width, height);
    } else {
        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(0, 0, width, height);
    }
}

function drawPausedOverlay() {
    if (!gamePaused) {
        return;
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawPlatforms();
    drawPieces();
    drawTraps();
    drawPlayer();
    drawPausedOverlay();
}

function gameLoop() {
    updateMovingObjects();
    updatePlayer();
    draw();

    requestAnimationFrame(gameLoop);
}

function restartPlatformer() {
    lives = Math.max(lives, 1);
    loadLevel(currentLevelIndex);
}

function restartWholeGame() {
    currentLevelIndex = 0;
    lives = 3;
    loadLevel(currentLevelIndex);
}

loadLevel(currentLevelIndex);
gameLoop();