// First-visit tutorial, used like a new visitor (touch). Runner: sbonholo/formigo scripts/tutorial-test/run.mjs
// The app only runs inside Claude, so the copy served to the test gets a stand-in for window.claude that answers with a fixed text.
const FAKE = `<script>window.claude = { use: async n => { if (n !== "sample") return null;
  const f = async (msgs, o) => { const text = "Water boils at 100 C at sea level.\\nFOLLOWUPS: Why lower on a mountain?|What about salt water?"; for (let i = 10; i < text.length; i += 20) { await new Promise(r => setTimeout(r, 120)); o.onText({ text: text.slice(0, i) }); } return { text }; };
  f.limits = async () => ({ modelTiers: ["quick", "default", "complex"] }); return f; } };</script>`;
const tapOn = sel => async (page, t) => { await page.waitForTimeout(500); const r = await page.locator(sel).boundingBox(); await t.tap(r.x + r.width / 2, r.y + r.height / 2); };
export default {
  name: 'Omni Desk', root: '.', orient: 'both',
  // allow-same-origin: only so the test runner's own save-seeding script can load in the game frame
  patch: { 'index.html': s => s.replace('</head>', FAKE + '</head>').replace('sandbox="allow-scripts allow-pointer-lock"', 'sandbox="allow-scripts allow-pointer-lock allow-same-origin"') },
  start: async () => {},
  steps: [
    async (page, t) => { await tapOn('#input')(page, t); await page.keyboard.type('At what temperature does water boil?', { delay: 25 }); },
    async (page, t) => { await tapOn('#send')(page, t); await page.waitForTimeout(2600); await t.shot('2b-answered'); },
    tapOn('.modes button[data-mode="create"]')
  ],
  saves: { omnidesk_v2: { profile: { memory: [] }, chats: { c1: { title: 'Plan a trip', mode: 'answer', createdAt: 1764000000000, updatedAt: 1764000000000, turns: [{ role: 'user', content: 'Plan a trip' }, { role: 'assistant', content: 'Where to?' }], files: {} } } } },
  after: async (page, t) => { if (await page.evaluate(() => /water/.test(localStorage.getItem('omnidesk_v2') || ''))) t.ok(await page.evaluate(() => document.querySelector('.modes button[data-mode="create"]').getAttribute('aria-selected') === 'true'), 'the question was answered and the Create tab is open'); },
  replay: async page => { await page.locator('.modes button[data-mode="questions"]').click(); await page.locator('#showTutorial').click(); },
};
