// @vitest-environment node
import { EventEmitter } from 'node:events';
import { expect, it, vi } from 'vitest';
import { createChatApiHandler } from '../api/ai/chat.js';

function makeRequest(body = { messages: [{ role: 'user', content: 'Pomóż.' }] }) {
  const request = new EventEmitter();
  request.method = 'POST';
  request.headers = { 'content-type': 'application/json', host: 'example.test' };
  request.body = body;
  return request;
}

function makeResponse() {
  const response = new EventEmitter();
  response.headers = {};
  response.chunks = [];
  response.destroyed = false;
  response.writableEnded = false;
  response.setHeader = (name, value) => { response.headers[name] = value; };
  response.status = status => { response.statusCode = status; return response; };
  response.json = body => { response.body = body; response.writableEnded = true; return body; };
  response.writeHead = (status, headers) => { response.statusCode = status; Object.assign(response.headers, headers); };
  response.flushHeaders = vi.fn();
  response.write = chunk => { response.chunks.push(chunk); return true; };
  response.end = () => { response.writableEnded = true; };
  return response;
}

it('streams when requested and passes an abort signal to the tutor', async () => {
  let observedSignal;
  const tutor = vi.fn(async (_body, signal) => { observedSignal = signal; return { status: 200, body: { message: 'Gotowe.', proposals: [] } }; });
  const response = makeResponse();
  await createChatApiHandler({ tutor })(makeRequest({ stream: true, messages: [{ role: 'user', content: 'Pomóż.' }] }), response);

  expect(tutor).toHaveBeenCalledOnce();
  expect(observedSignal).toBeInstanceOf(AbortSignal);
  expect(response.headers['Content-Type']).toContain('text/event-stream');
  expect(response.chunks.join('')).toContain('"type":"done"');
  expect(response.chunks.join('')).toContain('Gotowe.');
  expect(response.writableEnded).toBe(true);
});

it('aborts on the total request deadline and on client disconnect', async () => {
  const runUntilAbort = async ({ timeoutMs, disconnect = false }) => {
    let observedSignal;
    const tutor = vi.fn((_body, signal) => {
      observedSignal = signal;
      return new Promise(resolve => signal.addEventListener('abort', () => resolve({ status: 504, body: { message: 'cancelled' } }), { once: true }));
    });
    const response = makeResponse();
    const pending = createChatApiHandler({ tutor, timeoutMs })(makeRequest(), response);
    if (disconnect) { response.destroyed = true; response.emit('close'); }
    await pending;
    return { observedSignal, response };
  };

  const timed = await runUntilAbort({ timeoutMs: 10 });
  expect(timed.observedSignal.aborted).toBe(true);
  expect(timed.response.statusCode).toBe(504);
  const disconnected = await runUntilAbort({ timeoutMs: 50_000, disconnect: true });
  expect(disconnected.observedSignal.aborted).toBe(true);
});
