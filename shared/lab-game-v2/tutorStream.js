// Shared SSE framing for both the provider stream and the browser connection.
export async function readSSE(response, onEvent, { signal } = {}) {
  if (!response.body) throw new Error('Brak strumienia odpowiedzi.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const abort = () => { void reader.cancel().catch(() => {}); };
  if (signal?.aborted) { abort(); reader.releaseLock(); throw signal.reason; }
  signal?.addEventListener('abort', abort, { once: true });
  let buffer = '', event = 'message', data = [], stopped = false;
  const line = value => {
    if (!value) { if (data.length && onEvent({ event, data: data.join('\n') }) === false) stopped = true; event = 'message'; data = []; return; }
    if (value.startsWith(':')) return;
    const colon = value.indexOf(':');
    const field = colon < 0 ? value : value.slice(0, colon);
    const content = colon < 0 ? '' : value.slice(colon + 1).replace(/^ /, '');
    if (field === 'event') event = content;
    if (field === 'data') data.push(content);
  };
  const feed = () => {
    let index;
    while (!stopped && (index = buffer.indexOf('\n')) >= 0) {
      line(buffer.slice(0, index).replace(/\r$/, ''));
      buffer = buffer.slice(index + 1);
    }
  };
  try {
    while (!stopped) { const part = await reader.read(); if (part.done) break; buffer += decoder.decode(part.value, { stream: true }); feed(); }
    if (stopped) { void reader.cancel().catch(() => {}); return; }
    buffer += decoder.decode(); feed();
    if (buffer) line(buffer.replace(/\r$/, ''));
    line('');
  } catch (error) { void reader.cancel().catch(() => {}); throw error; }
  finally { signal?.removeEventListener('abort', abort); reader.releaseLock(); }
}

export async function readProviderCompletion(response, onEvent) {
  if (!response.headers?.get('content-type')?.includes('text/event-stream')) return response.json();
  let content = '', complete = false;
  const calls = new Map();
  await readSSE(response, ({ data }) => {
    if (data === '[DONE]') { complete = true; return false; }
    const chunk = JSON.parse(data);
    if (chunk.error || chunk.choices?.[0]?.finish_reason === 'error') throw new Error('Dostawca przerwał odpowiedź.');
    const delta = chunk.choices?.[0]?.delta;
    if (!delta) return;
    if (delta.reasoning || delta.reasoning_details?.length) onEvent?.({ type: 'status', phase: 'thinking' });
    if (typeof delta.content === 'string' && delta.content) {
      content += delta.content;
      if (content.length > 150000) throw new Error('Odpowiedź jest zbyt duża.');
      onEvent?.({ type: 'delta', text: delta.content });
    }
    for (const part of delta.tool_calls ?? []) {
      onEvent?.({ type: 'status', phase: 'editing' });
      const index = part.index ?? 0;
      const call = calls.get(index) ?? { type: 'function', function: { name: '', arguments: '' } };
      if (part.id) call.id = part.id;
      call.function.name += part.function?.name ?? '';
      call.function.arguments += part.function?.arguments ?? '';
      if (calls.size > 10 || call.function.arguments.length > 150000) throw new Error('Propozycja jest zbyt duża.');
      calls.set(index, call);
      if (call.id && ['search_gamelab_docs', 'search_java_docs', 'propose_project_files'].includes(call.function.name)) {
        onEvent?.({ type: 'tool_call', id: call.id, name: call.function.name, status: 'running' });
      }
    }
  });
  if (!complete) throw new Error('Strumień zakończył się przed ukończeniem odpowiedzi.');
  return { choices: [{ message: { content, ...(calls.size ? { tool_calls: [...calls.values()] } : {}) } }] };
}

function incompleteResponseError(response) {
  return response?.incomplete_details?.reason === 'max_output_tokens'
    ? new Error('Odpowiedź przekroczyła limit długości. Poproś o krótszy fragment lub zmiany w jednym pliku.')
    : new Error('Odpowiedź została przerwana przed ukończeniem.');
}

export async function readOpenAIResponse(response, onEvent) {
  if (!response.headers?.get('content-type')?.includes('text/event-stream')) {
    const result = await response.json();
    if (result?.status === 'incomplete') throw incompleteResponseError(result);
    return result;
  }
  let completedResponse;
  let complete = false;
  await readSSE(response, ({ event, data }) => {
    if (data === '[DONE]') return;
    let chunk;
    try { chunk = JSON.parse(data); } catch { throw new Error('OpenAI zwrócił nieprawidłowe zdarzenie.'); }
    const type = chunk.type || event;
    if (type === 'error' || type === 'response.failed') throw new Error('OpenAI przerwał odpowiedź.');
    if (type === 'response.incomplete') throw incompleteResponseError(chunk.response);
    if (type === 'response.in_progress') onEvent?.({ type: 'status', phase: 'thinking' });
    if (['response.output_item.added', 'response.output_item.done'].includes(type) && chunk.item?.type === 'function_call') {
      const item = chunk.item;
      let input;
      if (item.arguments) { try { input = JSON.parse(item.arguments); } catch { /* Wait for complete arguments. */ } }
      // Code proposals are already visible in the diff; keep source out of the activity trace.
      if (item.name === 'propose_project_files' && input) input = { files: Array.isArray(input.proposals) ? input.proposals.filter(item => item && typeof item === 'object').map(({ path, operation }) => ({ path, operation })) : [] };
      onEvent?.({ type: 'tool_call', id: item.call_id ?? item.id, name: item.name, status: 'running', ...(input ? { input } : {}) });
    }
    if (type === 'response.output_text.delta' && typeof chunk.delta === 'string' && chunk.delta) onEvent?.({ type: 'delta', text: chunk.delta });
    if (type === 'response.function_call_arguments.delta') onEvent?.({ type: 'status', phase: 'editing' });
    if (type === 'response.completed') {
      completedResponse = chunk.response;
      complete = !!completedResponse;
      return false;
    }
  });
  if (!complete) throw new Error('Strumień OpenAI zakończył się przed ukończeniem odpowiedzi.');
  return completedResponse;
}

export async function sendTutorStream(res, handler, payload, signal) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
  res.flushHeaders?.();
  const emit = event => { if (!res.destroyed && !res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`); };
  emit({ type: 'status', phase: 'connecting' });
  const heartbeat = setInterval(() => { if (!res.destroyed && !res.writableEnded) res.write(': waiting\n\n'); }, 10000);
  try {
    const result = await handler(payload, signal, emit);
    emit(result.status === 200 ? { type: 'done', ...result.body } : { type: 'error', message: result.body.message });
  } catch { emit({ type: 'error', message: 'Strumień odpowiedzi został przerwany.' }); }
  finally { clearInterval(heartbeat); if (!res.destroyed) res.end(); }
}

export async function readTutorStream(response, onEvent, signal) {
  let answer;
  await readSSE(response, ({ data }) => {
    const event = JSON.parse(data);
    if (event.type === 'error') throw new Error(event.message || 'Odpowiedź została przerwana.');
    if (event.type === 'done') {
      if (typeof event.message !== 'string' || !event.message.trim()) throw new Error('Tutor zwrócił pustą odpowiedź. Spróbuj ponownie.');
      answer = { message: event.message, proposals: event.proposals ?? [], context: event.context ?? null };
      return false;
    }
    onEvent?.(event);
  }, { signal });
  if (!answer) throw new Error('Odpowiedź nie została ukończona. Spróbuj ponownie.');
  return answer;
}
