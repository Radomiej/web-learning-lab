import { readTutorStream } from '../../shared/lab-game-v2/tutorStream.js';

export const TUTOR_REQUEST_TIMEOUT_MS = 65000;
const timeoutMessage = 'Przekroczono czas oczekiwania na odpowiedź tutora. Spróbuj ponownie.';
function httpError(status) {
  if ([408, 504].includes(status)) return new Error(`${timeoutMessage} (HTTP ${status})`);
  return new Error(`Pomoc AI jest chwilowo niedostępna (HTTP ${status}). Spróbuj ponownie.`);
}
async function request(path, options = {}, onEvent, timeoutMs = TUTOR_REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const abort = () => controller.abort(options.signal?.reason);
  if (options.signal?.aborted) abort();
  else options.signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(new DOMException(timeoutMessage, 'TimeoutError')), timeoutMs);
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    if (response.ok && response.headers.get('content-type')?.includes('text/event-stream')) return await readTutorStream(response, onEvent, controller.signal);
    let data;
    try { data = await response.json(); } catch {
      if (controller.signal.aborted) throw controller.signal.reason;
      if (!response.ok) throw httpError(response.status);
      throw new Error('Backend zwrócił nieczytelną odpowiedź. Spróbuj ponownie.');
    }
    if (!response.ok) throw typeof data?.message === 'string' ? new Error(data.message) : httpError(response.status);
    return data;
  } catch (error) {
    if (controller.signal.aborted) throw controller.signal.reason ?? new DOMException('Anulowano zapytanie.', 'AbortError');
    if (error instanceof TypeError) throw new Error('Nie można połączyć się z pomocą AI. Sprawdź połączenie i spróbuj ponownie.');
    throw error;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', abort);
  }
}
export const loadTutorConfig = ({ signal } = {}) => request('/api/ai/config', { signal }, undefined, 10000);
export const sendTutorMessage = (payload, { signal, onEvent, timeoutMs } = {}) => request('/api/ai/chat', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, stream: true }), signal,
}, onEvent, timeoutMs);
