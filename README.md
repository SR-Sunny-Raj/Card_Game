# Card Game (High-Card Duel)

A two-player browser card game with a classic wooden-table UI, backed by a **Java Jakarta Servlet** (for Tomcat / Docker) and **Node.js Serverless Functions** (for zero-config deployment on **Vercel** and **Netlify**).

---

## Features

- **Two-Player Round Flow**: Enter both player names, deal 3 hidden cards to each player from a shuffled 52-card deck, reveal cards individually, inspect each player's highest card & score, and declare the round winner.
- **Multi-Runtime Backend**:
  - **Vercel**: Static frontend served from `pages/` with `/playGame` rewritten to `api/playGame.js`.
  - **Netlify**: Static frontend published from `pages/` with `/playGame` redirected to `netlify/functions/playGame.js`.
  - **Docker / Tomcat 10**: Full Java 17 + Maven WAR build (`pom.xml` + `Dockerfile`) serving `pages/` and `CardGameServlet` at `/playGame`.
- **Zero External Runtime Dependencies**: The frontend uses vanilla HTML/CSS/ES modules, and the serverless functions use pure Node.js with no `npm` packages required.

---

## Architecture

### High-Level Overview

```text
+-------------------------------------------------------------------+
|                        Browser (pages/)                           |
|   index.html  +  CSS/style.css  +  app.js  +  images/<suit>/*.png |
+---------------------------------+---------------------------------+
                                  |
                  GET /playGame?player1=...&player2=...
                                  |
        +-------------------------+-------------------------+
        |                         |                         |
        v                         v                         v
+---------------+       +-------------------+     +-------------------+
|    Vercel     |       |      Netlify      |     |  Tomcat / Docker  |
|  vercel.json  |       |   netlify.toml    |     |     web.xml       |
|  rewrite ->   |       |   redirect ->     |     |  @WebServlet      |
| api/playGame  |       | netlify/functions |     |  CardGameServlet  |
+-------+-------+       +---------+---------+     +---------+---------+
        |                         |                         |
        +------------+------------+                         |
                     |                                      |
                     v                                      v
           +-------------------+                  +-------------------+
           |  lib/cardGame.js  |                  | CardGameDAOImpl   |
           | (Node.js Engine)  |                  | (Java 17 Engine)  |
           +-------------------+                  +-------------------+
```

### Request & Game Lifecycle

1. **Player Registration**: The user enters Player 1 and Player 2 names in the `#name-modal` dialog (`pages/index.html`).
2. **Round Deal**: Clicking **Start Game** calls `GET ./playGame?player1=<name1>&player2=<name2>` in `pages/app.js`.
3. **Deck & Scoring Engine** (identical in `src/com/psl/gems/card/CardGameDAOImpl.java` and `lib/cardGame.js`):
   - Builds a 52-card deck across 4 suits and 13 ranks.
   - Shuffles the deck and deals **3 unique cards** to each player.
   - Computes each card's score using:
     $$\text{Score} = (\text{Rank Weight} \times 4) + \text{Suit Weight}$$
     - **Rank Weights**: `TWO=0`, `THREE=1`, `FOUR=2`, `FIVE=3`, `SIX=4`, `SEVEN=5`, `EIGHT=6`, `NINE=7`, `TEN=8`, `JACK=9`, `QUEEN=10`, `KING=11`, `ACE=12`
     - **Suit Weights**: `CLUB=0`, `DIAMOND=1`, `HEART=2`, `SPADE=3`
     - Score range: `0` (`CLUB-TWO`) to `51` (`SPADE-ACE`).
   - Selects each player's highest-scoring card and determines the winner.
4. **Interactive Reveal**:
   - Clicking each card flips it from `images/back.png` to `images/<suit>/<rank>.png`.
   - Once all 3 cards for a player are revealed, **Show Highest Card** is enabled.
   - Once both players' highest cards are revealed, **Decide Winner** highlights the winning/losing player boxes and displays **Start New Game**.

### API Contract (`GET /playGame`)

**Query Parameters:**
- `player1` (optional, defaults to `"Sunny"`)
- `player2` (optional, defaults to `"Ankita"`)

**Response (`200 OK`, `application/json`):**

```json
{
  "player1name": "Alice",
  "player2name": "Bob",
  "p1card1": "HEART-TEN",
  "p1card2": "CLUB-FOUR",
  "p1card3": "SPADE-KING",
  "p2card1": "DIAMOND-ACE",
  "p2card2": "CLUB-SEVEN",
  "p2card3": "HEART-TWO",
  "p1highestcard": "SPADE-KING",
  "p2highestcard": "DIAMOND-ACE",
  "p1highestscore": "47",
  "p2highestscore": "49",
  "highestscore": "49",
  "winner": "Bob"
}
```

---

## Folder Structure

```text
Card_Game/
├── api/
│   └── playGame.js                  # Vercel serverless function (/api/playGame)
├── lib/
│   └── cardGame.js                  # Shared Node.js deck, shuffle, deal & scoring engine
├── netlify/
│   └── functions/
│       └── playGame.js              # Netlify serverless function (/.netlify/functions/playGame)
├── pages/                           # Static frontend & WAR web root
│   ├── CSS/
│   │   └── style.css                # Board grid layout, modal, card & winner/loser styles
│   ├── images/
│   │   ├── club/                    # 13 club card PNGs (two.png .. ace.png)
│   │   ├── diamond/                 # 13 diamond card PNGs
│   │   ├── heart/                   # 13 heart card PNGs
│   │   ├── spade/                   # 13 spade card PNGs
│   │   ├── back.png                 # Face-down card back
│   │   ├── blank_card.png           # Placeholder for highest card slot
│   │   └── wooden.jpg               # Table background texture
│   ├── WEB-INF/
│   │   └── web.xml                  # Jakarta EE 5.0 deployment descriptor
│   ├── app.js                       # Client-side game state, DOM updates & /playGame fetch
│   ├── index.html                   # Game UI markup
│   └── output.json                  # Sample JSON output generated by TestClient
├── src/
│   ├── com/psl/gems/
│   │   ├── Card.java                # Card model (Suit + Rank, Comparable)
│   │   ├── Player.java              # Player model
│   │   ├── Rank.java                # Enum of card ranks (TWO..ACE) with weights 0..12
│   │   ├── Suit.java                # Enum of card suits (CLUB..SPADE) with weights 0..3
│   │   ├── card/
│   │   │   ├── CardGameDAO.java     # Game operations interface
│   │   │   └── CardGameDAOImpl.java # Deck generation, shuffling, dealing & scoring logic
│   │   └── client/
│   │       ├── CardGameServlet.java # Jakarta Servlet mapped to /playGame
│   │       └── TestClient.java      # CLI runner that prints results & writes pages/output.json
│   └── main/webapp/META-INF/
│       └── MANIFEST.MF
├── Dockerfile                       # Multi-stage Maven build + Tomcat 10.0 runtime
├── netlify.toml                     # Netlify publish directory & /playGame redirect
├── pom.xml                          # Maven WAR build config (Java 17, Jakarta Servlet 5.0)
├── vercel.json                      # Vercel output directory & /playGame rewrite
└── README.md
```

---

## Deployment

### 1. Deploy to Vercel

The repository includes [`vercel.json`](vercel.json) and [`api/playGame.js`](api/playGame.js).

- **Via Vercel Dashboard**:
  1. Import the Git repository in Vercel.
  2. Keep the **Framework Preset** as `Other` (handled automatically by `vercel.json`).
  3. Click **Deploy**.
- **Via Vercel CLI**:
  ```bash
  npx vercel
  ```
  For production:
  ```bash
  npx vercel --prod
  ```

### 2. Deploy to Netlify

The repository includes [`netlify.toml`](netlify.toml) and [`netlify/functions/playGame.js`](netlify/functions/playGame.js).

- **Via Netlify Dashboard**:
  1. Import the Git repository in Netlify.
  2. Leave build command empty and publish directory as `pages` (auto-detected from `netlify.toml`).
  3. Click **Deploy site**.
- **Via Netlify CLI**:
  ```bash
  npx netlify-cli dev     # local testing
  npx netlify-cli deploy --prod
  ```

### 3. Deploy with Docker (Tomcat 10 + Java 17)

```bash
docker build -t card-game .
docker run -p 8080:8080 card-game
```

Then open `http://localhost:8080`.

---

## Local Development

### Option A: Maven + Tomcat (Java Backend)

```bash
mvn clean package
```

Deploy `target/ROOT.war` to Tomcat 10.x (Jakarta Servlet 5.0).

### Option B: Java CLI (`TestClient`)

Run `com.psl.gems.client.TestClient` from your IDE or with `java` to simulate a round in the terminal and write a sample payload to `pages/output.json`.
