const NAME = 'ValueScout Show-me';
const port = process.argv[2];
const deadline = Date.now() + 60_000;
let title = 'never opened';

while (title !== NAME && Date.now() < deadline) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const targets = await fetch(`http://127.0.0.1:${port}/json`).then(
    (res) => res.json(),
    () => [],
  );
  title = targets.find((target) => target.type === 'page' && target.url.includes('renderer/index.html'))?.title ?? title;
}

if (title !== NAME) throw new Error(`the installed app's window: ${title}`);
console.log(`ok   the installed app opens as ${title}`);
