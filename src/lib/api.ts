/**
 * The site can run in two places:
 * - on Render, next to its own server (API_BASE is empty);
 * - on GitHub Pages, where VITE_API_BASE points to the Render server, which may be asleep.
 */
export const API_BASE: string = (import.meta.env?.VITE_API_BASE as string | undefined) || '';

let ready = API_BASE === '';
let waking: Promise<boolean> | null = null;

export const isApiReady = (): boolean => ready;

/** Wakes the server in the background; resolves to true once it answers. */
export function wakeApi(): Promise<boolean> {
  if (ready) return Promise.resolve(true);
  if (!waking) {
    waking = (async () => {
      const deadline = Date.now() + 90_000;
      while (Date.now() < deadline) {
        try {
          const res = await fetch(`${API_BASE}/api/health`, { cache: 'no-store' });
          if (res.ok && (await res.json())?.ok) {
            ready = true;
            break;
          }
        } catch {
          // still asleep
        }
        await new Promise((r) => setTimeout(r, 3000));
      }
      waking = null;
      return ready;
    })();
  }
  return waking;
}
