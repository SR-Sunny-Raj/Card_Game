const SUITS = [
  { name: 'CLUB', weight: 0 },
  { name: 'DIAMOND', weight: 1 },
  { name: 'HEART', weight: 2 },
  { name: 'SPADE', weight: 3 },
];

const RANKS = [
  { name: 'TWO', weight: 0 },
  { name: 'THREE', weight: 1 },
  { name: 'FOUR', weight: 2 },
  { name: 'FIVE', weight: 3 },
  { name: 'SIX', weight: 4 },
  { name: 'SEVEN', weight: 5 },
  { name: 'EIGHT', weight: 6 },
  { name: 'NINE', weight: 7 },
  { name: 'TEN', weight: 8 },
  { name: 'JACK', weight: 9 },
  { name: 'QUEEN', weight: 10 },
  { name: 'KING', weight: 11 },
  { name: 'ACE', weight: 12 },
];

/**
 * Builds a standard 52-card deck matching Suit/Rank weights in Java.
 * @returns {Array<{suit: object, rank: object, label: string}>}
 */
function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        label: `${suit.name}-${rank.name}`,
      });
    }
  }
  return deck;
}

/**
 * Shuffles a deck in place using Fisher-Yates.
 * @param {Array} deck
 */
function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

/**
 * Deals 3 unique cards to each of the 2 players.
 * @param {Array} deck
 * @returns {[Array, Array]}
 */
function deal(deck) {
  const player1Cards = [];
  const player2Cards = [];

  for (let i = 0; i < 3; i += 1) {
    const idx1 = Math.floor(Math.random() * deck.length);
    player1Cards.push(deck.splice(idx1, 1)[0]);

    const idx2 = Math.floor(Math.random() * deck.length);
    player2Cards.push(deck.splice(idx2, 1)[0]);
  }

  return [player1Cards, player2Cards];
}

function getCardScore(card) {
  return card.rank.weight * 4 + card.suit.weight;
}

function getHighestCard(cards) {
  let maxCard = cards[0];
  let maxScore = getCardScore(maxCard);

  for (const card of cards) {
    const score = getCardScore(card);
    if (score > maxScore) {
      maxScore = score;
      maxCard = card;
    }
  }

  return { card: maxCard, score: maxScore };
}

/**
 * Runs a single round of the card game and returns the JSON payload
 * expected by pages/app.js (matching CardGameServlet.java).
 * @param {string} rawPlayer1
 * @param {string} rawPlayer2
 * @returns {object}
 */
function playRound(rawPlayer1, rawPlayer2) {
  const player1Name =
    typeof rawPlayer1 === 'string' && rawPlayer1.trim()
      ? rawPlayer1.trim()
      : 'Sunny';
  const player2Name =
    typeof rawPlayer2 === 'string' && rawPlayer2.trim()
      ? rawPlayer2.trim()
      : 'Ankita';

  const deck = createDeck();
  shuffle(deck);
  const [p1Cards, p2Cards] = deal(deck);

  const p1Best = getHighestCard(p1Cards);
  const p2Best = getHighestCard(p2Cards);

  const winner = p1Best.score > p2Best.score ? player1Name : player2Name;
  const highestScore = Math.max(p1Best.score, p2Best.score);

  return {
    player1name: player1Name,
    player2name: player2Name,
    p1card1: p1Cards[0].label,
    p1card2: p1Cards[1].label,
    p1card3: p1Cards[2].label,
    p2card1: p2Cards[0].label,
    p2card2: p2Cards[1].label,
    p2card3: p2Cards[2].label,
    p1highestcard: p1Best.card.label,
    p2highestcard: p2Best.card.label,
    p1highestscore: String(p1Best.score),
    p2highestscore: String(p2Best.score),
    highestscore: String(highestScore),
    winner,
  };
}

module.exports = {
  createDeck,
  shuffle,
  deal,
  getCardScore,
  getHighestCard,
  playRound,
};
