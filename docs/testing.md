# Testing ChessX

A test is a small piece of code that uses your game and checks the answer. Instead of opening the
game and drawing cards until a Skip turns up, a test hands the game a Skip and checks who goes next.
All the tests together take about a second.

## Run them

```
npm install          (once, to get the test tool)
npm test             runs every test once
npm run test:watch   keeps running, and re-runs when you save a file (press q to stop)
```

To run one file: `npm test -- rps`

You don't need `npm run dev` running.

## What a test looks like

From `tests/shared/rps.test.js`:

```js
import { expect, test } from 'vitest';
import { rpsWinner } from '@shared';

test('rock beats scissors', () => {
  expect(rpsWinner('rock', 'scissors')).toBe(1); // 1 = the first player wins
});
```

- `test('...', () => { ... })` is one test. The text says what should be true.
- `expect(something).toBe(answer)` is the check. If they don't match, the test fails.

Most tests have three steps: set something up, do one thing, check the result.

```js
test('Skip lets the same player draw again', () => {
  const game = gameWithCards(['skip']); // set up: the next card is a Skip
  game.draw(); //                          do one thing
  expect(game.current).toBe(1); //         check: still player 1
});
```

## Write your first one

1. Open `tests/shared/cardGame.test.js`.
2. Add this inside `describe('number cards', ...)`, after the last test there:

   ```js
   test('a 2 gives two moves', () => {
     const game = gameWithCards(['2']);
     game.draw();
     expect(game.movesLeft).toBe(2);
   });
   ```

3. Run `npm test`. There is one more passing test than before.
4. Change `toBe(2)` to `toBe(5)` and run it again to see a failure. It shows what the test expected,
   what it received, and the line. Then change it back.

Step 4 is a good habit: a test you have never seen fail might not be checking anything.

## Where tests go

| You want to test          | Put it in       | Copy from                 |
| ------------------------- | --------------- | ------------------------- |
| A card, turn or deck rule | `tests/shared/` | `cardGame.test.js`        |
| An online match check     | `tests/server/` | `gameSession.test.js`     |
| A screen or a button      | `tests/client/` | `MainMenuScreen.test.jsx` |

The file name must end in `.test.js`, or `.test.jsx` if it shows something on screen.

`gameWithCards(['2', 'skip'])` in `tests/helpers.js` starts a game where you choose the cards. Import
it with `import { gameWithCards } from '../helpers.js';`

## Checks you'll use most

| Write                            | Passes when                                |
| -------------------------------- | ------------------------------------------ |
| `expect(x).toBe(3)`              | x is exactly 3 (numbers, text, true/false) |
| `expect(x).toEqual({ a: 1 })`    | an object or list has the same contents    |
| `expect(x).toBeNull()`           | x is null (the game's "not allowed")       |
| `expect(list).toHaveLength(72)`  | the list has 72 things in it               |
| `expect(x).not.toBe(3)`          | x is anything but 3                        |
| `expect(() => doIt()).toThrow()` | running it causes an error                 |

All of them: https://vitest.dev/api/expect

## When to write one

- **You add a rule:** write a test that says what the rule does.
- **You find a bug:** write a test that fails because of it, then fix the bug. It can't come back unnoticed.

Don't test how things look (colours, spacing). Check those in the browser.

## CI/CD: GitHub runs the tests for you

- **CI** (continuous integration) means your checks run by themselves after every push. The steps are
  in `.github/workflows/test.yml`: install, lint, test, build. Results are on the repo's **Actions** tab.
  A green tick means everything passed. For a red X, click it and open the step that failed.
- **CD** (continuous deployment) means new code goes live by itself. Render does this when you push
  to `main`. `render.yaml` tells it to wait until the checks pass, so a failed test doesn't reach players.

So: work on a branch, push, wait for the green tick, then merge into `main`.

## Why Vitest and not Jest?

They do the same job and tests look nearly the same (`test`, `expect`, `toBe`), so most Jest tutorials
still help. This project is built with Vite, and Vitest reads the same `vite.config.js`, so `@shared`
and React files work in tests without setting them up twice.
In a Jest example, `jest.fn()` becomes `vi.fn()`, and you import what you use from `'vitest'`.
