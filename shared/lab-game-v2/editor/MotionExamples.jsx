import { useEffect, useRef, useState } from 'react';
import { createPaths } from '../paths.js';
import { createSequences } from '../sequences.js';
import './AssetCatalog.css';

class PreviewVector { constructor(x = 0, y = 0) { this.x = x; this.y = y; } }
const { SplinePath } = createPaths({ Component: class {}, Vector2: PreviewVector });
const { ActionSequence } = createSequences({ Component: class {} });
const paths = {
  polyline: SplinePath.polyline([{ x: 50, y: 180 }, { x: 160, y: 60 }, { x: 300, y: 230 }, { x: 570, y: 100 }]),
  quadratic: SplinePath.quadratic({ x: 50, y: 240 }, { x: 300, y: -70 }, { x: 570, y: 240 }),
  cubic: SplinePath.cubic({ x: 50, y: 220 }, { x: 150, y: 0 }, { x: 430, y: 360 }, { x: 570, y: 90 }),
  circle: SplinePath.circle(310, 160, 105),
};
export function MotionExamples({ language = 'java' }) {
  const [kind, setKind] = useState('cubic');
  const [moving, setMoving] = useState(() => !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [distance, setDistance] = useState(0);
  const path = paths[kind];
  useEffect(() => { if (!moving) return; const timer = setInterval(() => setDistance(value => (value + 6) % (2 * path.getLength())), 50); return () => clearInterval(timer); }, [moving, path]);
  const point = path.getPointAtDistance(distance <= path.getLength() ? distance : 2 * path.getLength() - distance);
  const line = Array.from({ length: 129 }, (_, index) => { const p = path.getPoint(index / 128); return `${p.x},${p.y}`; }).join(' ');
  const prefix = language === 'java' ? '' : 'GameLab.';
  const controlPoints = { polyline: [[50,180],[160,60],[300,230],[570,100]], quadratic: [[50,240],[300,-70],[570,240]], cubic: [[50,220],[150,0],[430,360],[570,90]] };
  const pointCode = ([x,y]) => language === 'java' ? `new Vector2(${x},${y})` : `{x:${x},y:${y}}`;
  const values = controlPoints[kind]?.map(pointCode).join(', ') ?? '';
  const args = kind === 'circle' ? '310,160,105' : kind === 'polyline' ? (language === 'java' ? `new Vector2[]{${values}}` : `[${values}]`) : values;
  const curve = `${prefix}SplinePath.${kind}(${args})`;

  return <section className="lab-motion-examples"><h3>Ścieżki: ruch obiektu po punktach i krzywych</h3><p><code>SplinePath</code> opisuje trasę. <code>PathFollower</code> prowadzi obiekt po niej z prędkością w px/s. Dostępne są łamana, kwadratowa i sześcienna krzywa Béziera oraz okrąg.</p>
    <div className="lab-animation-controls"><label>Kształt ścieżki<select value={kind} onChange={event => { setKind(event.target.value); setDistance(0); }}><option value="polyline">Łamana</option><option value="quadratic">Bézier kwadratowy</option><option value="cubic">Bézier sześcienny</option><option value="circle">Okrąg</option></select></label><button className="button button--ghost" type="button" onClick={() => setMoving(value => !value)}>{moving ? 'Zatrzymaj ruch' : 'Odtwórz ruch'}</button></div>
    <svg viewBox="0 0 640 320" className="lab-motion-stage" role="img" aria-label="Obiekt poruszający się po wybranej ścieżce"><rect width="640" height="320" fill="#102c40" /><polyline points={line} fill="none" stroke="#5bd7c3" strokeWidth="3" /><circle cx={point.x} cy={point.y} r="12" fill="#ffd166" /></svg><p>Długość: około {Math.round(path.getLength())} px · prędkość podglądu: 120 px/s.</p>
    <pre><code>{language === 'java' ? `SplinePath path = ${curve};\nPathFollower follow = object.addComponent(new PathFollower(path, 120));\nfollow.mode = "ping-pong";\nfollow.rotateToPath = true;` : `const path = ${curve};\nconst follow = object.addComponent(new GameLab.PathFollower(path, 120));\nfollow.mode = 'ping-pong';\nfollow.rotateToPath = true;`}</code></pre><p><code>once</code> zatrzymuje obiekt na końcu, <code>loop</code> wraca na początek, a <code>ping-pong</code> odwraca kierunek. Ścieżka używa współrzędnych świata i bezpośrednio ustawia pozycję; nie rozwiązuje kolizji. Nie steruj tym samym obiektem jednocześnie przez kontroler ruchu.</p>
    <SequencePreview language={language} />
    <h3>Proste kombo lub skill</h3><p>W komponencie ucznia trzymaj cooldown w sekundach. Gdy sekwencja już działa albo cooldown jest większy od zera, pomiń kolejne naciśnięcie. Akcje mogą uruchamiać <code>HitSlash2D</code>, dźwięk i drżenie kamery; <code>delay</code> ustala odstęp między uderzeniami.</p><pre><code>{language === 'java' ? '// onCreate: zbuduj kroki tylko raz.\ncombo.call(() -> firstHit()).delay(0.15)\n     .call(() -> secondHit());\n// onUpdate: po sprawdzeniu cooldownu i !combo.isRunning():\ncombo.play();' : '// onCreate: zbuduj kroki tylko raz.\ncombo.call(() => firstHit()).delay(0.15)\n     .call(() => secondHit());\n// onUpdate: po sprawdzeniu cooldownu i !combo.isRunning():\ncombo.play();'}</code></pre><p><code>firstHit</code> i <code>secondHit</code> to metody Twojego komponentu. Korzystaj z istniejących obrażeń, efektów i cooldownu; nie potrzebujesz nowego systemu statystyk.</p>
  </section>;
}

function SequencePreview({ language }) {
  const initial = () => ({ phase: 'Gotowe', elapsed: 0, door: Math.PI / 2, actor: { x: 100, y: 190 }, visible: true, inside: false });
  const [frame, setFrame] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const model = useRef(initial()), sequence = useRef(null);
  const update = () => {
    const m = model.current;
    if (m.doorTween) m.door = m.doorTween.from + (m.doorTween.to - m.doorTween.from) * Math.min(1, (m.elapsed - m.doorTween.start) / .5);
    if (m.walk) m.actor = m.walk.path.getPointAtDistance(Math.min(1, (m.elapsed - m.walk.start) / 1) * m.walk.path.getLength());
  };
  function start() {
    sequence.current?.cancel(); model.current = initial();
    const m = model.current;
    sequence.current = new ActionSequence()
      .call(() => { m.phase = 'Otwórz drzwi'; m.doorTween = { from: Math.PI / 2, to: Math.PI, start: m.elapsed }; }).delay(.5)
      .call(() => { m.phase = 'Podejdź i wsiądź'; m.walk = { path: SplinePath.polyline([{ x: 100, y: 190 }, { x: 350, y: 190 }, { x: 400, y: 180 }]), start: m.elapsed }; }).delay(1)
      .call(() => { m.visible = false; m.phase = 'Zamknij drzwi'; m.doorTween = { from: Math.PI, to: Math.PI / 2, start: m.elapsed }; }).delay(.5)
      .call(() => { m.inside = true; m.phase = 'Sterowanie samochodem'; })
      .onComplete(() => setPlaying(false)).onCancel(() => { m.phase = 'Przerwano — postać na zewnątrz'; m.visible = true; m.doorTween = null; m.walk = null; m.door = Math.PI / 2; m.inside = false; m.actor = { x: 100, y: 190 }; })
      .play();
    setFrame({ ...m }); setPlaying(true);
  }
  useEffect(() => { if (!playing) return; const timer = setInterval(() => { const m = model.current; m.elapsed += .025; update(); sequence.current.onUpdate(.025); setFrame({ ...m }); }, 25); return () => clearInterval(timer); }, [playing]);
  useEffect(() => () => sequence.current?.cancel(), []);
  const radians = frame.door, end = { x: 350 + Math.cos(radians) * 55, y: 145 + Math.sin(radians) * 55 };
  return <section><h3>Jedna sekwencja, kilka GameObjectów</h3><p><code>ActionSequence</code> wykonuje akcje i opóźnienia po kolei. Jedna akcja może uruchomić kilka tweenów równolegle. Tutaj koordynujemy drzwi, postać i samochód.</p><div className="lab-animation-controls"><button className="button button--ghost" type="button" onClick={start}>{playing ? 'Od początku' : 'Uruchom sekwencję'}</button><button className="button button--ghost" type="button" disabled={!playing} onClick={() => { sequence.current.cancel(); setPlaying(false); setFrame({ ...model.current }); }}>Anuluj sekwencję</button></div>
    <svg viewBox="0 0 640 300" className="lab-motion-stage" role="img" aria-label="Podgląd otwierania drzwi i wsiadania do auta"><rect width="640" height="300" fill="#102c40" /><rect x="350" y="100" width="130" height="170" rx="25" fill={frame.inside ? '#e5ad45' : '#447faf'} /><rect x="370" y="120" width="90" height="40" rx="5" fill="#a4d7e8" /><rect x="370" y="215" width="90" height="25" fill="#203b50" /><line x1="350" y1="145" x2={end.x} y2={end.y} stroke="#f5cb70" strokeWidth="9" />{frame.visible && <circle cx={frame.actor.x} cy={frame.actor.y} r="14" fill="#5bd7c3" />}</svg><p role="status">{frame.phase}</p>
    <pre><code>{language === 'java' ? 'ActionSequence sequence = player.addComponent(new ActionSequence());\nsequence.call(() -> openDoor())\n    .delay(0.5)\n    .call(() -> movePlayerToSeat())\n    .delay(1.0)\n    .call(() -> closeDoor())\n    .delay(0.5)\n    .call(() -> switchToCar())\n    .onCancel(() -> restorePlayer())\n    .play();' : 'const sequence = player.addComponent(new GameLab.ActionSequence());\nsequence.call(() => openDoor())\n    .delay(0.5)\n    .call(() => movePlayerToSeat())\n    .delay(1.0)\n    .call(() => closeDoor())\n    .delay(0.5)\n    .call(() => switchToCar())\n    .onCancel(() => restorePlayer())\n    .play();'}</code></pre><p>Nazwy akcji w przykładzie są metodami Twojego komponentu. W nich użyj <code>Tweens</code> i referencji do obiektów. <code>cancel()</code> zatrzymuje następne kroki; w <code>onCancel</code> anuluj uruchomione tweeny i przywróć sterowanie. Wyłączenie lub usunięcie właściciela także anuluje sekwencję. Podgląd pokazuje kolejność akcji, nie symulację kolizji.</p>
  </section>;
}
