const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'src')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

app.get('/healthz', (req, res) => {
  res.status(200).send('OK');
});

// Config endpoint: inject env-based game URLs for the landing page
app.get('/config.js', (req, res) => {
  res.type('application/javascript');
  const tetris = process.env.GAME_TETRIS_URL || '';
  const invaders = process.env.GAME_INVADERS_URL || '';
  const pacman = process.env.GAME_PACMAN_URL || '';
  res.send(
    'window.GAME_TETRIS_URL=' + JSON.stringify(tetris) + ';' +
    'window.GAME_INVADERS_URL=' + JSON.stringify(invaders) + ';' +
    'window.GAME_PACMAN_URL=' + JSON.stringify(pacman) + ';'
  );
});

app.listen(port, () => {
  console.log(`Retro Arcade Hub 2 portal listening on port ${port}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  app.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
