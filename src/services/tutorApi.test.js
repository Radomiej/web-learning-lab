// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { sendTutorMessage, loadTutorConfig } from './tutorApi.js';

afterEach(() => vi.unstubAllGlobals());
it('shows a useful timeout for a non-JSON gateway error', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>Gateway timeout</html>', { status: 504, headers: { 'Content-Type': 'text/html' } })));
  await expect(sendTutorMessage({ messages: [] })).rejects.toThrow(/czas|504/i);
});
it('limits a stalled request and preserves explicit cancellation', async () => {
  vi.stubGlobal('fetch', vi.fn((_path, options) => new Promise((_resolve, reject) => {
    const fail = () => reject(options.signal.reason);
    if (options.signal.aborted) fail(); else options.signal.addEventListener('abort', fail, { once: true });
  })));
  await expect(sendTutorMessage({}, { timeoutMs: 15 })).rejects.toThrow(/czas/i);
  const controller = new AbortController(); controller.abort();
  await expect(sendTutorMessage({}, { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
});
it('accepts completed streamed replies without waiting for a closed socket', async () => {
  let cancelled = false;
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode('data: {"type":"done","message":"Gotowe","proposals":[]}\n\n')); },
    cancel() { cancelled = true; },
  }), { headers: { 'Content-Type': 'text/event-stream' } })));
  const outcome = await Promise.race([sendTutorMessage({}), new Promise(resolve => setTimeout(() => resolve('stalled'), 50))]);
  expect(outcome).toMatchObject({ message: 'Gotowe' });
  expect(cancelled).toBe(true);
});
it('rejects a successful HTML response instead of showing an empty tutor bubble', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>login</html>', { headers: { 'Content-Type': 'text/html' } })));
  await expect(loadTutorConfig()).rejects.toThrow(/odpowiedź|Backend/i);
});

it('times out a body that stalls after stream headers arrived', async () => {
  let cancelled = false;
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new ReadableStream({ cancel() { cancelled = true; } }), { headers: { 'Content-Type': 'text/event-stream' } })));
  await expect(sendTutorMessage({}, { timeoutMs: 15 })).rejects.toThrow(/czas/i);
  expect(cancelled).toBe(true);
});
