import { createGameLab, getGameRuntimeScript } from './gameRuntime.js';
function boot() { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(new Proxy({}, { get: () => () => {} })); const lab = createGameLab({ window, document, requestAnimationFrame: () => 1, cancelAnimationFrame() {}, skipAssetLoading: true }); lab.run(class extends lab.Game {}, { canvas: document.createElement('canvas') }); return lab; }
afterEach(() => vi.restoreAllMocks());
test('one sequence coordinates several objects and completes exactly once', () => {
 const lab = boot();try { const a=lab.current.createObject('A'),b=lab.current.createObject('B');let complete=0;
 const seq=a.addComponent(new lab.ActionSequence()).call(()=>a.transform.x=11).delay(.15).call(()=>b.transform.y=22).onComplete(()=>complete++).play();
 lab.current.step(.1);expect(a.transform.x).toBe(11);expect(b.transform.y).toBe(0);
 lab.current.step(.1);expect(b.transform.y).toBe(22);expect(complete).toBe(1);expect(seq.isRunning()).toBe(false);lab.current.step(.1);expect(complete).toBe(1);
 } finally { lab.dispose(); }
});
test('pause stops WORLD time and owner destruction cancels future actions once', () => {
 const lab=boot();try {const actor=lab.current.createObject('Actor');let hits=0,cancels=0;const seq=actor.addComponent(new lab.ActionSequence()).delay(.2).call(()=>hits++).onCancel(()=>cancels++).play();
 lab.current.step(.1);lab.current.pause();for(let i=0;i<20;i++)lab.current.step(.1);expect(hits).toBe(0);lab.current.resume();actor.destroy();seq.cancel();lab.current.step(.1);expect(hits).toBe(0);expect(cancels).toBe(1);
 } finally {lab.dispose();}
});
test('callback cancellation/restart cannot execute old subsequent steps', () => {
 const lab=boot();try {let later=0;const seq=lab.current.createObject('Sequence').addComponent(new lab.ActionSequence());seq.call(()=>seq.cancel()).call(()=>later++).play();lab.current.step(.1);expect(later).toBe(0);
 expect(()=>new lab.ActionSequence().delay(-1)).toThrow();expect(()=>new lab.ActionSequence().call(null)).toThrow();expect(getGameRuntimeScript()).toContain('createSequences');
 } finally {lab.dispose();}
});
