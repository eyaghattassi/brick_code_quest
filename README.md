# Brick Code Quest

A beginner-friendly mini game to practice JavaScript and Python basics.

## What it does

- Home page with a simple quest map
- Agent selection (4 custom agents)
- Grid movement by writing small code commands
- Quiz questions during the run
- Code-check mini challenges
- Win/Lose popups + dashboard recap
- Feedback form in the app

## Run locally

1. Install dependencies (only once):
   - `npm install`
2. Start server:
   - `npm start`
3. Open:
   - `http://localhost:4000`

## How to play

1. Click **Start playing**
2. Choose an agent
3. Write movement code in JS or Python
4. Click **Run**
5. Answer quizzes and code-check prompts to continue
6. Reach the gem without hitting walls/spikes

## Movement syntax

### JavaScript

```js
hero.moveDown(2)
hero.moveRight(5)
hero.moveDown(2)
```

### Python

```py
hero.move_down(2)
hero.move_right(5)
hero.move_down(2)
```

## Project structure

- `server.js` - tiny Node static server
- `public/index.html` - app UI
- `public/style.css` - app styles
- `public/game.js` - game logic
- `public/agent1.png` ... `public/agent4.png` - agent images

## Notes

- This project is intentionally simple for beginners.
- If you change UI or logic, refresh the browser (`Ctrl+F5`) to clear cache.
