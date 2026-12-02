import { createTutorHandler } from '../../server/tutor.js';
import { sendTutorStream } from '../../shared/lab-game-v2/tutorStream.js';

const handleTutor = createTutorHandler();
const MAX_REQUEST_MS = 50_000;

export function createChatApiHandler({ tutor = handleTutor, now = Date.now, timeoutMs = MAX_REQUEST_MS } = {}) {
  let active = 0;
  let count = 0;
  let windowStart = now();
  return async function chatApiHandler(request, response) {
    response.setHeader('Cache-Control', 'no-store');
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return response.status(405).json({ message: 'Użyj metody POST.' });
    }
    if (request.headers?.origin) {
      let origin;
      try { origin = new URL(request.headers.origin).host; } catch { return response.status(403).json({ message: 'Niedozwolone źródło.' }); }
      if (origin !== request.headers.host) return response.status(403).json({ message: 'Niedozwolone źródło.' });
    }
    if (!request.headers?.['content-type']?.startsWith('application/json')) return response.status(415).json({ message: 'Wymagany JSON.' });
    if (now() - windowStart >= 60000) { count = 0; windowStart = now(); }
    if (active >= 2 || count >= 10) return response.status(429).json({ message: 'Zbyt wiele zapytań. Poczekaj chwilę.' });
    let body = request.body;
    try {
      if (typeof body === 'string') body = JSON.parse(body);
      if (Buffer.byteLength(JSON.stringify(body ?? {})) > 524288) return response.status(413).json({ message: 'Zapytanie jest zbyt duże.' });
    } catch { return response.status(400).json({ message: 'Nieprawidłowy JSON.' }); }

    active++; count++;
    const controller = new AbortController();
    const abort = () => controller.abort();
    const onClose = () => { if (!response.writableEnded) abort(); };
    request.on?.('aborted', abort);
    response.on?.('close', onClose);
    const timer = setTimeout(() => controller.abort(new DOMException('Tutor request exceeded its time budget.', 'TimeoutError')), timeoutMs);
    try {
      if (body?.stream === true) return await sendTutorStream(response, tutor, body ?? {}, controller.signal);
      const result = await tutor(body ?? {}, controller.signal);
      if (!response.destroyed) return response.status(result.status).json(result.body);
    } catch {
      if (!response.destroyed && !response.headersSent) return response.status(controller.signal.aborted ? 504 : 502).json({ message: controller.signal.aborted ? 'Przekroczono czas zapytania korepetytora.' : 'Nie udało się obsłużyć zapytania korepetytora.' });
    } finally {
      clearTimeout(timer);
      request.removeListener?.('aborted', abort);
      response.removeListener?.('close', onClose);
      active--;
    }
  };
}

export default createChatApiHandler();
