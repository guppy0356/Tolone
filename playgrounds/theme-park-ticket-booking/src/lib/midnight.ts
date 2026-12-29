// Tokyo midnight falls at 15:00 UTC. Recalculate after each tick or wake-up.
export function refreshAtMidnight(refresh: () => void) {
  let timer: number;
  function schedule() {
    window.clearTimeout(timer);
    const now = Date.now();
    const next = new Date(now);
    next.setUTCHours(15, 0, 0, 0);
    if (+next <= now) next.setUTCDate(next.getUTCDate() + 1);
    timer = window.setTimeout(() => {
      refresh();
      schedule();
    }, +next - now);
  }
  schedule();
  return () => window.clearTimeout(timer);
}
