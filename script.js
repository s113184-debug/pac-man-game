const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

const TILE_SIZE = 20;
const ROWS = 21;
const COLS = 19;

canvas.width = COLS * TILE_SIZE;
canvas.height = ROWS * TILE_SIZE;

const map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,2,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,2,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,3,1,3,1,1,1,0,1,1,1,1],
    [1,1,1,1,0,1,3,3,3,3,3,3,3,1,0,1,1,1,1],
    [1,1,1,1,0,1,3,1,1,3,1,1,3,1,0,1,1,1,1],
    [3,3,3,3,0,3,3,1,3,3,3,1,3,3,0,3,3,3,3],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [1,1,1,1,0,1,3,3,3,3,3,3,3,1,0,1,1,1,1],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,1],
    [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

let score = 0;
let pellets = 0;
let frightenedMode = false;
let frightenedTimer = 0;

const pacman = {
    x: 9 * TILE_SIZE,
    y: 15 * TILE_SIZE,
    dx: 0,
    dy: 0,
    next_dx: 0,
    next_dy: 0,
    radius: TILE_SIZE / 2 - 2,
    speed: 2,
    mouthOpen: 0.75,
    mouthOpening: true,
};

const ghosts = [
    { x: 8 * TILE_SIZE, y: 9 * TILE_SIZE, dx: 2, dy: 0, color: '#FF0000', id: 0, isFrightened: false },
    { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE, dx: -2, dy: 0, color: '#FFB8FF', id: 1, isFrightened: false },
    { x: 10 * TILE_SIZE, y: 9 * TILE_SIZE, dx: 2, dy: 0, color: '#00FFFF', id: 2, isFrightened: false },
    { x: 9 * TILE_SIZE, y: 8 * TILE_SIZE, dx: -2, dy: 0, color: '#FFB852', id: 3, isFrightened: false }
];

function drawMaze() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const tile = map[row][col];
            if (tile === 1) { // Wall
                ctx.fillStyle = '#0000FF';
                ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            } else if (tile === 0) { // Pellet
                ctx.beginPath();
                ctx.arc(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, 2, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFFFF';
                ctx.fill();
            } else if (tile === 2) { // Power Pellet
                ctx.beginPath();
                ctx.arc(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, 5, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFFFF';
                ctx.fill();
            }
        }
    }
}

function drawPacman() {
    if (pacman.mouthOpening) {
        pacman.mouthOpen += 0.05;
        if (pacman.mouthOpen >= 1) pacman.mouthOpening = false;
    } else {
        pacman.mouthOpen -= 0.05;
        if (pacman.mouthOpen <= 0.25) pacman.mouthOpening = true;
    }

    let startAngle = 0;
    let endAngle = Math.PI * 2;
    let mouth = Math.PI / 4 * pacman.mouthOpen;

    if (pacman.dx > 0) { startAngle = mouth; endAngle = Math.PI * 2 - mouth; } 
    else if (pacman.dx < 0) { startAngle = Math.PI + mouth; endAngle = Math.PI - mouth; }
    else if (pacman.dy > 0) { startAngle = Math.PI / 2 + mouth; endAngle = Math.PI / 2 - mouth; } 
    else if (pacman.dy < 0) { startAngle = -Math.PI / 2 + mouth; endAngle = -Math.PI / 2 - mouth; }

    ctx.beginPath();
    ctx.arc(pacman.x + TILE_SIZE / 2, pacman.y + TILE_SIZE / 2, pacman.radius, startAngle, endAngle);
    ctx.lineTo(pacman.x + TILE_SIZE / 2, pacman.y + TILE_SIZE / 2);
    ctx.fillStyle = '#FFFF00';
    ctx.fill();
    ctx.closePath();
}

function drawGhosts() {
    ghosts.forEach(ghost => {
        const color = ghost.isFrightened ? '#0000FF' : ghost.color;
        ctx.beginPath();
        ctx.arc(ghost.x + TILE_SIZE / 2, ghost.y + TILE_SIZE / 2, pacman.radius, Math.PI, 0);
        ctx.lineTo(ghost.x + TILE_SIZE, ghost.y + TILE_SIZE);
        ctx.lineTo(ghost.x, ghost.y + TILE_SIZE);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ghost.x + TILE_SIZE / 3, ghost.y + TILE_SIZE / 2, 2, 0, Math.PI * 2);
        ctx.arc(ghost.x + 2 * TILE_SIZE / 3, ghost.y + TILE_SIZE / 2, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF';
        ctx.fill();
    });
}

function updatePacmanPosition() {
    const isAlignedX = pacman.x % TILE_SIZE === 0;
    const isAlignedY = pacman.y % TILE_SIZE === 0;

    // 1. Check if we can switch to the buffered direction
    if (isAlignedX && isAlignedY) {
        const currentGridX = pacman.x / TILE_SIZE;
        const currentGridY = pacman.y / TILE_SIZE;
        let targetGridX = currentGridX;
        let targetGridY = currentGridY;

        if (pacman.next_dx < 0) { targetGridX--; }
        else if (pacman.next_dx > 0) { targetGridX++; }
        else if (pacman.next_dy < 0) { targetGridY--; }
        else if (pacman.next_dy > 0) { targetGridY++; }

        if (map[targetGridY] && map[targetGridY][targetGridX] !== 1) {
            pacman.dx = pacman.next_dx;
            pacman.dy = pacman.next_dy;
        }
    }

    // 2. Check if the current path is blocked
    if (isAlignedX && isAlignedY) {
        const currentGridX = pacman.x / TILE_SIZE;
        const currentGridY = pacman.y / TILE_SIZE;
        let targetGridX = currentGridX;
        let targetGridY = currentGridY;

        if (pacman.dx < 0) { targetGridX--; }
        else if (pacman.dx > 0) { targetGridX++; }
        else if (pacman.dy < 0) { targetGridY--; }
        else if (pacman.dy > 0) { targetGridY++; }
        
        if (map[targetGridY] && map[targetGridY][targetGridX] === 1) {
            pacman.dx = 0;
            pacman.dy = 0;
        }
    }

    // 3. Move Pac-Man
    pacman.x += pacman.dx;
    pacman.y += pacman.dy;

    // 4. Teleport
    if (pacman.x < -TILE_SIZE) { pacman.x = (COLS - 1) * TILE_SIZE; }
    if (pacman.x > COLS * TILE_SIZE) { pacman.x = 0; }
}

window.addEventListener('keydown', (e) => {
    e.preventDefault();
    switch (e.key) {
        case 'ArrowUp': pacman.next_dx = 0; pacman.next_dy = -pacman.speed; break;
        case 'ArrowDown': pacman.next_dx = 0; pacman.next_dy = pacman.speed; break;
        case 'ArrowLeft': pacman.next_dx = -pacman.speed; pacman.next_dy = 0; break;
        case 'ArrowRight': pacman.next_dx = pacman.speed; pacman.next_dy = 0; break;
    }
});

function updateGhostsPosition() {
    ghosts.forEach(ghost => {
        const isAlignedX = ghost.x % TILE_SIZE === 0;
        const isAlignedY = ghost.y % TILE_SIZE === 0;

        // If at an intersection, decide on a new direction
        if (isAlignedX && isAlignedY) {
            const currentGridX = ghost.x / TILE_SIZE;
            const currentGridY = ghost.y / TILE_SIZE;
            const possibleDirections = [];

            // Check Up, Down, Left, Right for valid paths
            if (map[currentGridY - 1] && map[currentGridY - 1][currentGridX] !== 1) possibleDirections.push({ dx: 0, dy: -pacman.speed });
            if (map[currentGridY + 1] && map[currentGridY + 1][currentGridX] !== 1) possibleDirections.push({ dx: 0, dy: pacman.speed });
            if (map[currentGridY][currentGridX - 1] !== 1) possibleDirections.push({ dx: -pacman.speed, dy: 0 });
            if (map[currentGridY][currentGridX + 1] !== 1) possibleDirections.push({ dx: pacman.speed, dy: 0 });

            // Filter out the reverse direction, unless it's the only option (dead end)
            let validDirections = possibleDirections.filter(dir => dir.dx !== -ghost.dx || dir.dy !== -ghost.dy);
            if (validDirections.length === 0 && possibleDirections.length > 0) {
                validDirections = possibleDirections; // Must reverse at dead end
            }

            // Choose a random valid direction
            if (validDirections.length > 0) {
                const newDirection = validDirections[Math.floor(Math.random() * validDirections.length)];
                ghost.dx = newDirection.dx;
                ghost.dy = newDirection.dy;
            }
        }

        // Move the ghost
        ghost.x += ghost.dx;
        ghost.y += ghost.dy;
    });
}

function checkCollisions() {
    const gridX = Math.floor((pacman.x + TILE_SIZE / 2) / TILE_SIZE);
    const gridY = Math.floor((pacman.y + TILE_SIZE / 2) / TILE_SIZE);

    if (map[gridY] && map[gridY][gridX] === 0) {
        map[gridY][gridX] = 3;
        score += 10;
        scoreEl.innerText = score;
        pellets--;
    }

    if (map[gridY] && map[gridY][gridX] === 2) {
        map[gridY][gridX] = 3;
        score += 50;
        frightenedMode = true;
        frightenedTimer = 300;
        ghosts.forEach(g => g.isFrightened = true);
    }

    for (const ghost of ghosts) {
        const distX = (pacman.x + pacman.radius) - (ghost.x + pacman.radius);
        const distY = (pacman.y + pacman.radius) - (ghost.y + pacman.radius);
        const distance = Math.sqrt(distX * distX + distY * distY);

        if (distance < pacman.radius * 2) {
            if (ghost.isFrightened) {
                score += 200;
                ghost.x = 9 * TILE_SIZE;
                ghost.y = 9 * TILE_SIZE;
                ghost.isFrightened = false;
            } else {
                alert("Game Over! Final Score: " + score);
                document.location.reload();
                return;
            }
        }
    }
}

function countPellets() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (map[row][col] === 0) {
                pellets++;
            }
        }
    }
}

function gameLoop() {
    if (frightenedMode) {
        frightenedTimer--;
        if (frightenedTimer <= 0) {
            frightenedMode = false;
            ghosts.forEach(g => g.isFrightened = false);
        }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawMaze();
    drawPacman();
    drawGhosts();
    
    updatePacmanPosition();
    updateGhostsPosition();
    checkCollisions();

    if (pellets === 0) {
        alert("You Win!");
        document.location.reload();
        return;
    }

    requestAnimationFrame(gameLoop);
}

countPellets();
gameLoop();