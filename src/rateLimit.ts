// Лимит действует в пределах одного процесса. Храним только время запросов.
export function createLimiter(max: number, windowMs = 60_000) {
  const timestamps: number[] = [];
  return (now = Date.now()) => {
    while (timestamps.length && timestamps[0] <= now - windowMs)
      timestamps.shift();
    if (timestamps.length >= max)
      return Math.ceil((timestamps[0] + windowMs - now) / 1000);
    timestamps.push(now);
    return 0;
  };
}
