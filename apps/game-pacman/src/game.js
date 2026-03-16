(function() {
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var livesEl = document.getElementById('lives');
  var startBtn = document.getElementById('startButton');
  var messageBox = document.getElementById('messageBox');
  var messageText = document.getElementById('messageText');
  var messageBtn = document.getElementById('messageButton');

  var TILE = 16;
  var COLS = 28;
  var ROWS = 31;
  var WALL = 1;
  var DOT = 2;
  var EMPTY = 0;

  var maze = [];
  var score = 0;
  var lives = 3;
  var gameOver = true;
  var gameWon = false;
  var pacman = { x: 14, y: 23, dir: 0, nextDir: 0, mouth: 0 };
  var ghosts = [];
  var animId;

  var dirs = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];

  function showMessage(msg) {
    messageText.textContent = msg;
    messageBox.style.display = 'block';
    startBtn.style.display = 'block';
  }
  messageBtn.onclick = function() { messageBox.style.display = 'none'; };

  function buildMaze() {
    var layout = [
      '############################',
      '#............##............#',
      '#.####.#####.##.#####.####.#',
      '#.#......##.....##......#.#',
      '#.####.#####.#####.####.#',
      '#..........................#',
      '#.####.##.########.##.####.#',
      '#......##....##....##......#',
      '######.##### ## #####.######',
      '     #.#          #.#      ',
      '######.## ###### ##.######',
      '#............##............#',
      '#.####.#####.##.#####.####.#',
      '#....##.............##....#',
      '####.##.##.######.##.##.####',
      '#......##....##....##......#',
      '#.########.##.########.##.#',
      '#..........................#',
      '############################'
    ];
    maze = [];
    for (var r = 0; r < layout.length; r++) {
      var row = [];
      var line = layout[r];
      for (var c = 0; c < COLS; c++) {
        var ch = c < line.length ? line.charAt(c) : ' ';
        if (ch === '#') row.push(WALL);
        else if (ch === '.') row.push(DOT);
        else row.push(EMPTY);
      }
      maze.push(row);
    }
    while (maze.length < ROWS) {
      var emptyRow = [];
      for (var i = 0; i < COLS; i++) emptyRow.push(EMPTY);
      maze.push(emptyRow);
    }
  }

  function init() {
    buildMaze();
    score = 0;
    lives = 3;
    gameOver = false;
    gameWon = false;
    pacman.x = 14;
    pacman.y = 23;
    pacman.dir = 0;
    pacman.nextDir = 0;
    pacman.mouth = 0;
    ghosts = [
      { x: 13, y: 9, color: '#f00', dx: 1, dy: 0 },
      { x: 14, y: 9, color: '#f0f', dx: -1, dy: 0 },
      { x: 15, y: 9, color: '#0ff', dx: 0, dy: 1 }
    ];
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    startBtn.style.display = 'none';
    messageBox.style.display = 'none';
    if (animId) cancelAnimationFrame(animId);
    loop();
  }

  function getTile(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return WALL;
    return maze[y][x];
  }

  function setTile(x, y, v) {
    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) maze[y][x] = v;
  }

  function drawMaze() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (getTile(c, r) === WALL) {
          ctx.fillStyle = '#22f';
          ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
          ctx.strokeStyle = '#55f';
          ctx.strokeRect(c * TILE, r * TILE, TILE, TILE);
        } else if (getTile(c, r) === DOT) {
          ctx.fillStyle = '#ffb897';
          ctx.beginPath();
          ctx.arc(c * TILE + TILE / 2, r * TILE + TILE / 2, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawPacman() {
    var px = pacman.x * TILE + TILE / 2;
    var py = pacman.y * TILE + TILE / 2;
    var open = 0.2 + Math.sin(pacman.mouth) * 0.3;
    ctx.fillStyle = '#ff0';
    ctx.beginPath();
    ctx.moveTo(px, py);
    var start = pacman.dir * Math.PI / 2 + open * Math.PI;
    var end = pacman.dir * Math.PI / 2 + (2 - open) * Math.PI;
    ctx.arc(px, py, TILE / 2 - 1, start, end);
    ctx.closePath();
    ctx.fill();
  }

  function drawGhosts() {
    ghosts.forEach(function(g) {
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(g.x * TILE + TILE / 2, g.y * TILE + TILE / 2 - 2, TILE / 2 - 1, Math.PI, 0);
      ctx.lineTo(g.x * TILE + TILE / 2 + TILE / 2 - 2, g.y * TILE + TILE / 2 + 2);
      ctx.lineTo(g.x * TILE + TILE / 2, g.y * TILE + TILE - 2);
      ctx.lineTo(g.x * TILE + TILE / 2 - (TILE / 2 - 2), g.y * TILE + TILE / 2 + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(g.x * TILE + TILE / 2 - 4, g.y * TILE + TILE / 2 - 2, 2, 0, Math.PI * 2);
      ctx.arc(g.x * TILE + TILE / 2 + 4, g.y * TILE + TILE / 2 - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00f';
      ctx.beginPath();
      ctx.arc(g.x * TILE + TILE / 2 - 4, g.y * TILE + TILE / 2 - 2, 1, 0, Math.PI * 2);
      ctx.arc(g.x * TILE + TILE / 2 + 4, g.y * TILE + TILE / 2 - 2, 1, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function movePacman() {
    var d = dirs[pacman.nextDir];
    var nx = pacman.x + d.x;
    var ny = pacman.y + d.y;
    if (getTile(nx, ny) !== WALL) {
      pacman.dir = pacman.nextDir;
      pacman.x = nx;
      pacman.y = ny;
      if (getTile(pacman.x, pacman.y) === DOT) {
        setTile(pacman.x, pacman.y, EMPTY);
        score += 10;
        scoreEl.textContent = score;
      }
    } else {
      d = dirs[pacman.dir];
      nx = pacman.x + d.x;
      ny = pacman.y + d.y;
      if (getTile(nx, ny) !== WALL) {
        pacman.x = nx;
        pacman.y = ny;
        if (getTile(pacman.x, pacman.y) === DOT) {
          setTile(pacman.x, pacman.y, EMPTY);
          score += 10;
          scoreEl.textContent = score;
        }
      }
    }
    pacman.mouth += 0.4;
  }

  function moveGhost(g) {
    var choices = [];
    for (var i = 0; i < 4; i++) {
      var nx = g.x + dirs[i].x;
      var ny = g.y + dirs[i].y;
      if (getTile(nx, ny) !== WALL) {
        var dist = Math.abs(nx - pacman.x) + Math.abs(ny - pacman.y);
        choices.push({ dx: dirs[i].x, dy: dirs[i].y, dist: dist });
      }
    }
    if (choices.length === 0) return;
    choices.sort(function(a, b) { return a.dist - b.dist; });
    var pick = Math.random() < 0.7 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
    g.x += pick.dx;
    g.y += pick.dy;
  }

  function checkGhostCollision() {
    for (var i = 0; i < ghosts.length; i++) {
      if (ghosts[i].x === pacman.x && ghosts[i].y === pacman.y) {
        lives--;
        livesEl.textContent = lives;
        if (lives <= 0) {
          gameOver = true;
          showMessage('Game Over! Score: ' + score);
          return;
        }
        pacman.x = 14;
        pacman.y = 23;
        ghosts[0].x = 13; ghosts[0].y = 9;
        ghosts[1].x = 14; ghosts[1].y = 9;
        ghosts[2].x = 15; ghosts[2].y = 9;
        return;
      }
    }
  }

  function checkWin() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (maze[r][c] === DOT) return;
      }
    }
    gameOver = true;
    gameWon = true;
    showMessage('You Win! Score: ' + score);
  }

  function update() {
    if (gameOver) return;
    movePacman();
    if (Math.floor(pacman.mouth) % 2 === 0) {
      ghosts.forEach(moveGhost);
      checkGhostCollision();
    }
    checkWin();
  }

  function draw() {
    drawMaze();
    drawPacman();
    drawGhosts();
  }

  function loop() {
    update();
    draw();
    if (!gameOver) animId = requestAnimationFrame(loop);
  }

  document.addEventListener('keydown', function(e) {
    if (gameOver) return;
    switch (e.key) {
      case 'ArrowUp': pacman.nextDir = 0; e.preventDefault(); break;
      case 'ArrowRight': pacman.nextDir = 1; e.preventDefault(); break;
      case 'ArrowDown': pacman.nextDir = 2; e.preventDefault(); break;
      case 'ArrowLeft': pacman.nextDir = 3; e.preventDefault(); break;
    }
  });

  startBtn.addEventListener('click', init);
  buildMaze();
  drawMaze();
  showMessage('Press Start to play Pacman!');
})();
