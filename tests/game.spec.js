// End-to-end tests for Inside an LLM. Run with: npm test
const { test, expect } = require('@playwright/test');

/** Opens the game and collects page errors. */
async function open(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('#nav button')).toHaveCount(15);
  return errors;
}
const level = (page, id) => page.click(`#nav button[data-t="${id}"]`);
const tier = (page, t) => page.click(`#tiers button[data-t="${t}"]`);

test('loads with all 15 levels and no errors', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#tok h2')).toHaveText('Text becomes tokens');
  await expect(page.locator('#stage canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('every level renders in every tier', async ({ page }) => {
  const errors = await open(page);
  const ids = await page.$$eval('#nav button', bs => bs.map(b => b.dataset.t));
  for (const t of ['1', '2', '3']) {
    await tier(page, t);
    for (const id of ids) {
      await level(page, id);
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('a wrong answer shows the correct answer and why', async ({ page }) => {
  await open(page);
  await tier(page, '2');
  await level(page, 'tok');
  const task = page.locator('#tokTasks .task').first();
  await task.locator('.qopts button[data-j="1"]').click();
  await expect(task.locator('.verdict')).toContainText('The correct answer is');
  await expect(task.locator('.qopts button.right')).toHaveCount(1);
  await expect(task.locator('.qopts button.wrong')).toHaveCount(1);
});

test('a math answer is checked with tolerance', async ({ page }) => {
  await open(page);
  await tier(page, '3');
  await level(page, 'att');
  await page.fill('#in-att_3_0', '0.67');
  await page.click('button[data-c="att@3#0"]');
  await expect(page.locator('#attTasks .task').first()).toHaveClass(/ok/);
});

test('hints unlock and "Show me" solves a level', async ({ page }) => {
  await open(page);
  await level(page, 'pos');
  for (let i = 0; i < 3; i++) await page.click('#pos .hintb');
  await expect(page.locator('#posHints p')).toHaveCount(3);
  await page.click('#pos .showme');
  await expect(page.locator('#posGoal')).toHaveClass(/won/, { timeout: 10_000 });
});

test('the Basics tokens challenge explains wrong answers', async ({ page }) => {
  await open(page);
  await page.click('#tokQ button[data-a="1"]');
  await expect(page.locator('#tokFb')).toContainText('The answer is');
});

test('Dutch toggle translates lessons and outline', async ({ page }) => {
  await open(page);
  await page.click('#langB');
  await expect(page.locator('#tok h2')).toHaveText('Tekst wordt tokens');
  await expect(page.locator('#nav')).toContainText('Bouw een GPT');
  await page.click('#langB');
  await expect(page.locator('#tok h2')).toHaveText('Text becomes tokens');
});

test('glossary terms show a definition', async ({ page }) => {
  await open(page);
  await page.locator('#tok abbr.g').first().hover();
  await expect(page.locator('#gpop')).toBeVisible();
  await page.click('#glossB');
  await expect(page.locator('#gsL div').first()).toBeVisible();
});

test('Python lab runs a script and draws a chart @python', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await level(page, 'py');
  await page.click('#snips button:has-text("Softmax + temperature")');
  await page.click('#run');
  await expect(page.locator('#pyStatus')).toHaveText('Done', { timeout: 150_000 });
  await expect(page.locator('#pyGoal')).toHaveClass(/won/);
});

test('capstone: the reference GPT generates text @python', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await level(page, 'gpt');
  await page.click('#capRun');
  await expect(page.locator('#capRunSt')).toContainText('Done', { timeout: 150_000 });
  await expect(page.locator('#capOut')).toContainText('the cat');
});

test('language, tier and progress survive a reload', async ({ page }) => {
  await open(page);
  await page.click('#langB');
  await tier(page, '2');
  await level(page, 'att');
  await page.reload();
  await expect(page.locator('#tok h2')).toHaveText('Tekst wordt tokens');
  await expect(page.locator('#tiers button.on')).toHaveAttribute('data-t', '2');
  await expect(page.locator('#att')).toBeVisible();
});

test('each tier returns to the level you were on', async ({ page }) => {
  await open(page);
  await level(page, 'block');          // Basics: Inside a block
  await tier(page, '3');
  await level(page, 'exam');           // Math: Final exam
  await tier(page, '1');
  await expect(page.locator('#block')).toBeVisible();
  await tier(page, '3');
  await expect(page.locator('#exam')).toBeVisible();
  await tier(page, '2');               // never visited: first unfinished level
  await expect(page.locator('#tok')).toBeVisible();
});

test('tier memory works with progress saved before the feature existed', async ({ page }) => {
  // progress in the old format (no per-tier memory), written before the page loads
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('inside-an-llm:v1', JSON.stringify({ tab: 'exam', tier: 3, done: { tok: 1, emb: 1 }, q: {}, hint: {} }));
    }
  });
  await page.goto('/');
  await expect(page.locator('#exam')).toBeVisible();
  await tier(page, '1');
  await expect(page.locator('#pos')).toBeVisible();   // first unfinished Basics level
  await level(page, 'train');
  await tier(page, '3');
  await expect(page.locator('#exam')).toBeVisible();
  await tier(page, '1');
  await expect(page.locator('#train')).toBeVisible();
});
