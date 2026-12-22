const START_TIMEOUT_MS = 12_000;
const STALL_TIMEOUT_MS = 8_000;
const MIN_FINISH_BUFFER_MS = 6_000;

export function watchPlayback(rate: number, expired: () => void) {
  let idle = setTimeout(expired, START_TIMEOUT_MS);
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let position = 0;
  let duration = 0;
  let paused = false;
  return {
    pause(value: boolean) {
      if (value === paused) return;
      paused = value;
      clearTimeout(idle);
      clearTimeout(deadline);
      deadline = undefined;
      if (!paused) idle = setTimeout(expired, START_TIMEOUT_MS);
    },
    observe(currentTime: number, reportedDuration: number) {
      if (paused) return;
      if (currentTime > position) {
        position = currentTime;
        clearTimeout(idle);
        idle = setTimeout(expired, STALL_TIMEOUT_MS);
      }
      if (
        position > 0 &&
        Number.isFinite(reportedDuration) &&
        reportedDuration > 0 &&
        (reportedDuration !== duration || deadline === undefined)
      ) {
        duration = reportedDuration;
        const remaining = (Math.max(0, duration - position) * 1000) / rate;
        clearTimeout(deadline);
        deadline = setTimeout(expired, remaining + Math.max(MIN_FINISH_BUFFER_MS, remaining * 0.2));
      }
    },
    clear() {
      clearTimeout(idle);
      clearTimeout(deadline);
    },
  };
}
