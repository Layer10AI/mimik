const NAME = 'ValueScout Show-me';
const deadline = Date.now() + 60_000;

async function page() {
  while (Date.now() < deadline) {
    const targets = await fetch('http://127.0.0.1:9333/json').then(
      (res) => res.json(),
      () => [],
    );
    const found = targets.find((target) => target.type === 'page' && target.url.includes('renderer/index.html'));
    if (found?.title) return found;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('the installed app never opened its window');
}

const { title } = await page();
if (title !== NAME) throw new Error(`the window is called ${title}`);
console.log(`ok   the installed app opens as ${title}`);
