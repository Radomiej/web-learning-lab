// Self-contained factory for the ordinary and serialized student runtimes.
export function createSequences({ Component }) {
  class ActionSequence extends Component {
    constructor() { super(); this._steps = []; this._running = false; this._index = 0; this._remaining = null; this._generation = 0; this._complete = null; this._cancel = null; }
    _append(step) { if (this._running) throw new Error('Zatrzymaj sekwencję przed dodaniem kroków.'); if (this._steps.length >= 64) throw new Error('Sekwencja może mieć do 64 kroków.'); this._steps.push(step); return this; }
    call(action) { if (typeof action !== 'function') throw new Error('Akcja musi być funkcją.'); return this._append({ action }); }
    delay(seconds) { if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Czas musi być nieujemny i skończony.'); return this._append({ seconds }); }
    onComplete(action) { if (typeof action !== 'function') throw new Error('Callback musi być funkcją.'); this._complete = action; return this; }
    onCancel(action) { if (typeof action !== 'function') throw new Error('Callback musi być funkcją.'); this._cancel = action; return this; }
    isRunning() { return this._running; }
    play() { if (this._running) return this; this._index = 0; this._remaining = null; this._running = true; this._generation++; return this; }
    cancel() { if (!this._running) return this; this._running = false; this._generation++; this._cancel?.(); return this; }
    onDisable() { this.cancel(); }
    onDestroy() { this.cancel(); }
    onUpdate(delta) {
      if (!Number.isFinite(delta) || delta < 0) throw new Error('Delta musi być nieujemna i skończona.');
      if (!this._running) return;
      const version = this._generation;
      let budget = delta;
      try {
        for (let count = 0; count <= 64 && this._running && version === this._generation; count++) {
          if (this._index >= this._steps.length) { this._running = false; this._complete?.(); return; }
          const step = this._steps[this._index];
          if (step.action) { this._index++; step.action(); continue; }
          if (this._remaining === null) this._remaining = step.seconds;
          if (budget + 1e-10 < this._remaining) { this._remaining -= budget; return; }
          budget = Math.max(0, budget - this._remaining); this._remaining = null; this._index++;
        }
      } catch (error) { this.cancel(); throw error; }
    }
  }
  return { ActionSequence };
}
