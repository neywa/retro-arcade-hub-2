document.addEventListener('DOMContentLoaded', function() {
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var scoreDisplay = document.getElementById('score');
  var livesDisplay = document.getElementById('lives');
  var startButton = document.getElementById('startButton');
  var messageBox = document.getElementById('messageBox');
  var messageText = document.getElementById('messageText');
  var messageButton = document.getElementById('messageButton');

  var playerWidth = 50, playerHeight = 20, playerSpeed = 4;
  var projectileWidth = 5, projectileHeight = 15, projectileSpeed = 7.5;
  var invaderRows = 5, invaderCols = 10, invaderWidth = 40, invaderHeight = 30;
  var invaderGap = 10, invaderSpeed = 0.5, invaderDrop = 30, invaderFireRate = 0.002;

  var player, projectiles = [], invaders = [], invaderProjectiles = [];
  var score = 0, lives = 3, gameOver = true, gameLoopId, keys = {};
  var invaderDirection = 1, invaderMoveTimer = 0;

  function showMessage(msg) {
    messageText.textContent = msg;
    messageBox.style.display = 'block';
    startButton.style.display = 'block';
  }

  messageButton.addEventListener('click', function() {
    messageBox.style.display = 'none';
  });

  function Player() {
    this.x = canvas.width / 2 - playerWidth / 2;
    this.y = canvas.height - playerHeight - 20;
    this.width = playerWidth;
    this.height = playerHeight;
    this.color = '#00ff00';
  }
  Player.prototype.draw = function() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = '#000';
    ctx.fillRect(this.x + this.width / 2 - 5, this.y + 5, 10, 10);
  };
  Player.prototype.update = function() {
    if (keys['ArrowLeft'] && this.x > 0) this.x -= playerSpeed;
    if (keys['ArrowRight'] && this.x < canvas.width - this.width) this.x += playerSpeed;
  };
  Player.prototype.shoot = function() {
    projectiles.push(new Projectile(this.x + this.width / 2 - projectileWidth / 2, this.y));
  };

  function Projectile(x, y, color, speed) {
    this.x = x;
    this.y = y;
    this.width = projectileWidth;
    this.height = projectileHeight;
    this.color = color || '#00ff00';
    this.speed = speed !== undefined ? speed : -projectileSpeed;
  }
  Projectile.prototype.draw = function() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  };
  Projectile.prototype.update = function() {
    this.y += this.speed;
  };

  function Invader(x, y) {
    this.x = x;
    this.y = y;
    this.width = invaderWidth;
    this.height = invaderHeight;
    this.color = '#00ff00';
  }
  Invader.prototype.draw = function() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.clearRect(this.x + 5, this.y + 5, 10, 10);
    ctx.clearRect(this.x + this.width - 15, this.y + 5, 10, 10);
  };
  Invader.prototype.move = function(dx, dy) {
    this.x += dx;
    this.y += dy;
  };

  function init() {
    score = 0;
    lives = 3;
    gameOver = false;
    projectiles = [];
    invaders = [];
    invaderProjectiles = [];
    invaderDirection = 1;
    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    startButton.style.display = 'none';
    messageBox.style.display = 'none';
    player = new Player();
    for (var r = 0; r < invaderRows; r++) {
      for (var c = 0; c < invaderCols; c++) {
        invaders.push(new Invader(
          c * (invaderWidth + invaderGap) + invaderGap,
          r * (invaderHeight + invaderGap) + invaderGap + 50
        ));
      }
    }
    if (gameLoopId) cancelAnimationFrame(gameLoopId);
    gameLoop();
  }

  function checkCollisions() {
    var i, j;
    for (i = projectiles.length - 1; i >= 0; i--) {
      for (j = invaders.length - 1; j >= 0; j--) {
        if (projectiles[i] && invaders[j] &&
            projectiles[i].x < invaders[j].x + invaders[j].width &&
            projectiles[i].x + projectiles[i].width > invaders[j].x &&
            projectiles[i].y < invaders[j].y + invaders[j].height &&
            projectiles[i].y + projectiles[i].height > invaders[j].y) {
          projectiles.splice(i, 1);
          invaders.splice(j, 1);
          score += 10;
          scoreDisplay.textContent = score;
          break;
        }
      }
    }
    for (i = invaderProjectiles.length - 1; i >= 0; i--) {
      if (invaderProjectiles[i].x < player.x + player.width &&
          invaderProjectiles[i].x + invaderProjectiles[i].width > player.x &&
          invaderProjectiles[i].y < player.y + player.height &&
          invaderProjectiles[i].y + invaderProjectiles[i].height > player.y) {
        invaderProjectiles.splice(i, 1);
        lives--;
        livesDisplay.textContent = lives;
        if (lives <= 0) {
          gameOver = true;
          showMessage('Game Over! Final Score: ' + score);
        }
      }
    }
    for (var k = 0; k < invaders.length; k++) {
      if (invaders[k].x < player.x + player.width &&
          invaders[k].x + invaders[k].width > player.x &&
          invaders[k].y < player.y + player.height &&
          invaders[k].y + invaders[k].height > player.y) {
        gameOver = true;
        showMessage('Game Over! The invaders reached you!');
      }
    }
  }

  function handlePlayerHit() {
    lives--;
    livesDisplay.textContent = lives;
    if (lives <= 0) {
      gameOver = true;
      showMessage('Game Over! Final Score: ' + score);
    }
  }

  function update() {
    if (gameOver) return;
    player.update();
    projectiles.forEach(function(p, idx) {
      p.update();
      if (p.y < 0) projectiles.splice(idx, 1);
    });
    invaderProjectiles.forEach(function(p, idx) {
      p.update();
      if (p.y > canvas.height) invaderProjectiles.splice(idx, 1);
    });
    var wallHit = false;
    var drop = 0;
    invaders.forEach(function(inv) {
      inv.move(invaderSpeed * invaderDirection, 0);
      if (inv.x <= 0 || inv.x >= canvas.width - inv.width) wallHit = true;
      if (inv.y + inv.height >= player.y) {
        gameOver = true;
        showMessage('Game Over! The invaders reached the bottom!');
      }
    });
    if (wallHit) {
      invaderDirection *= -1;
      drop = invaderDrop;
      invaders.forEach(function(inv) { inv.move(0, drop); });
    }
    invaders.forEach(function(inv) {
      if (Math.random() < invaderFireRate) {
        var canShoot = !invaders.some(function(other) {
          return other !== inv && other.x < inv.x + inv.width &&
            other.x + other.width > inv.x && other.y > inv.y;
        });
        if (canShoot) {
          invaderProjectiles.push(new Projectile(
            inv.x + inv.width / 2, inv.y + inv.height, '#ff0000', projectileSpeed
          ));
        }
      }
    });
    checkCollisions();
    if (invaders.length === 0) {
      gameOver = true;
      showMessage('You Win! Final Score: ' + score);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!gameOver) player.draw();
    projectiles.forEach(function(p) { p.draw(); });
    invaders.forEach(function(inv) { inv.draw(); });
    invaderProjectiles.forEach(function(p) { p.draw(); });
  }

  function gameLoop() {
    update();
    draw();
    if (!gameOver) gameLoopId = requestAnimationFrame(gameLoop);
  }

  window.addEventListener('keydown', function(e) {
    keys[e.key] = true;
    if (e.key === ' ' && !gameOver) {
      e.preventDefault();
      if (projectiles.filter(function(p) { return p.speed < 0; }).length < 3) {
        player.shoot();
      }
    }
  });
  window.addEventListener('keyup', function(e) { keys[e.key] = false; });
  startButton.addEventListener('click', init);
  showMessage('Ready to defend the galaxy? Press Start!');
});
