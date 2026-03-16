const canvas = document.getElementById('tetrisCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');

const ROW = 20;
const COL = 10;
const SQ = 20;
const VACANT = "WHITE";

const PIECES = [
  [[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], "cyan"],
  [[[1,0,0],[1,1,1],[0,0,0]], "blue"],
  [[[0,0,1],[1,1,1],[0,0,0]], "orange"],
  [[[1,1],[1,1]], "yellow"],
  [[[0,1,1],[1,1,0],[0,0,0]], "green"],
  [[[0,1,0],[1,1,1],[0,0,0]], "purple"],
  [[[1,1,0],[0,1,1],[0,0,0]], "red"]
];

let board, currentPiece, score, gameOver, gameLoopId, dropStart;

function drawSquare(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * SQ, y * SQ, SQ, SQ);
  ctx.strokeStyle = "#333";
  ctx.strokeRect(x * SQ, y * SQ, SQ, SQ);
}

function drawBoard() {
  for (let r = 0; r < ROW; r++) {
    for (let c = 0; c < COL; c++) {
      drawSquare(c, r, board[r][c]);
    }
  }
}

function Piece(tetromino, color) {
  this.tetromino = tetromino;
  this.color = color;
  this.x = 3;
  this.y = -2;
}

Piece.prototype.fill = function(color) {
  for (let r = 0; r < this.tetromino.length; r++) {
    for (let c = 0; c < this.tetromino[r].length; c++) {
      if (this.tetromino[r][c]) {
        drawSquare(this.x + c, this.y + r, color);
      }
    }
  }
};

Piece.prototype.draw = function() { this.fill(this.color); };
Piece.prototype.unDraw = function() { this.fill(VACANT); };

Piece.prototype.moveDown = function() {
  if (!this.collision(0, 1, this.tetromino)) {
    this.unDraw();
    this.y++;
    this.draw();
  } else {
    this.lock();
    currentPiece = randomPiece();
  }
};

Piece.prototype.moveRight = function() {
  if (!this.collision(1, 0, this.tetromino)) {
    this.unDraw();
    this.x++;
    this.draw();
  }
};

Piece.prototype.moveLeft = function() {
  if (!this.collision(-1, 0, this.tetromino)) {
    this.unDraw();
    this.x--;
    this.draw();
  }
};

Piece.prototype.rotate = function() {
  let nextPattern = this.tetromino.map((row, i) =>
    row.map((val, j) => this.tetromino[this.tetromino.length - 1 - j][i])
  );
  let kick = 0;
  if (this.collision(0, 0, nextPattern)) {
    kick = this.x > COL / 2 ? -1 : 1;
  }
  if (!this.collision(kick, 0, nextPattern)) {
    this.unDraw();
    this.x += kick;
    this.tetromino = nextPattern;
    this.draw();
  }
};

Piece.prototype.collision = function(x, y, piece) {
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < piece[r].length; c++) {
      if (!piece[r][c]) continue;
      let newX = this.x + c + x;
      let newY = this.y + r + y;
      if (newX < 0 || newX >= COL || newY >= ROW) return true;
      if (newY < 0) continue;
      if (board[newY][newX] !== VACANT) return true;
    }
  }
  return false;
};

Piece.prototype.lock = function() {
  for (let r = 0; r < this.tetromino.length; r++) {
    for (let c = 0; c < this.tetromino[r].length; c++) {
      if (this.tetromino[r][c]) {
        if (this.y + r < 0) {
          gameOver = true;
          displayMessage("Game Over! Score: " + score);
          startButton.style.display = "block";
          return;
        }
        board[this.y + r][this.x + c] = this.color;
      }
    }
  }
  let rowsCleared = 0;
  for (let r = 0; r < ROW; r++) {
    let isRowFull = true;
    for (let c = 0; c < COL; c++) {
      isRowFull = isRowFull && (board[r][c] !== VACANT);
    }
    if (isRowFull) {
      for (let y = r; y > 1; y--) board[y] = board[y - 1];
      board[0] = Array(COL).fill(VACANT);
      rowsCleared++;
    }
  }
  if (rowsCleared > 0) {
    score += rowsCleared * 10 * rowsCleared;
    scoreDisplay.innerHTML = score;
  }
  drawBoard();
};

function randomPiece() {
  let r = Math.floor(Math.random() * PIECES.length);
  return new Piece(PIECES[r][0], PIECES[r][1]);
}

function gameLoop() {
  if (gameOver) {
    cancelAnimationFrame(gameLoopId);
    return;
  }
  let now = Date.now();
  let delta = now - dropStart;
  if (delta > 1000) {
    currentPiece.moveDown();
    dropStart = Date.now();
  }
  gameLoopId = requestAnimationFrame(gameLoop);
}

function initGame() {
  board = [];
  for (let r = 0; r < ROW; r++) board[r] = Array(COL).fill(VACANT);
  drawBoard();
  score = 0;
  scoreDisplay.innerHTML = score;
  gameOver = false;
  currentPiece = randomPiece();
  dropStart = Date.now();
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  gameLoop();
  startButton.style.display = "none";
}

function handleControl(event) {
  if (gameOver) return;
  switch (event.key) {
    case "ArrowLeft": currentPiece.moveLeft(); break;
    case "ArrowRight": currentPiece.moveRight(); break;
    case "ArrowUp": currentPiece.rotate(); break;
    case "ArrowDown": currentPiece.moveDown(); break;
    case " ":
      event.preventDefault();
      while (!currentPiece.collision(0, 1, currentPiece.tetromino)) {
        currentPiece.unDraw();
        currentPiece.y++;
        currentPiece.draw();
      }
      currentPiece.lock();
      currentPiece = randomPiece();
      break;
  }
}

function displayMessage(message) {
  const messageBox = document.createElement('div');
  messageBox.className = 'message-box';
  messageBox.innerHTML = '<p>' + message + '</p><button class="message-box-button">OK</button>';
  document.body.appendChild(messageBox);
  messageBox.querySelector('.message-box-button').onclick = function() {
    document.body.removeChild(messageBox);
  };
}

document.addEventListener("keydown", handleControl);
startButton.addEventListener('click', initGame);
drawBoard();
