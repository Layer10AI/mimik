const AT_ONCE = 4;
const waiting: (() => void)[] = [];
let running = 0;

export async function takeRenderTurn<T>(render: () => Promise<T>): Promise<T> {
  if (running >= AT_ONCE) await new Promise<void>((resolve) => waiting.push(resolve));
  else running++;
  try {
    return await render();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else running--;
  }
}
