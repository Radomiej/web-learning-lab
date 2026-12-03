export function createTutorTrace(onChange) {
  let calls = [];
  let closed = false;
  return {
    update(event) {
      if (closed || event.type !== 'tool_call' || typeof event.id !== 'string' || typeof event.name !== 'string') return;
      const index = calls.findIndex(call => call.id === event.id);
      if (index < 0 && calls.length >= 40) return;
      const next = { ...(calls[index] ?? {}), ...event };
      calls = index < 0 ? [...calls, next] : calls.map((call, i) => i === index ? next : call);
      onChange(calls);
    },
    finish(status = 'completed') {
      if (closed) return;
      closed = true;
      calls = calls.map(call => call.status === 'running' ? { ...call, status } : call);
      if (calls.length) onChange(calls);
    },
  };
}

export function emitTutorTool(onEvent, call, status, details = {}) {
  onEvent?.({ type: 'tool_call', id: call.call_id ?? call.id, name: call.name ?? call.function?.name, status, ...details });
}
