const { playRound } = require('../lib/cardGame');

module.exports = (req, res) => {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { player1, player2 } = req.query || {};
  const result = playRound(player1, player2);

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(result);
};
