import {useState} from 'react';
import {Code} from '../../shared/lab-game-v2/editor/CodeExample.jsx';
import {gameLabApi,gameLabMembers} from '../data/gameLabApi.js';
import {shooterProject as project} from '../data/shooterProject.js';
import './ShooterGuide.css';

function DistanceDemo() {
  const [distance, setDistance] = useState(90);
  const x = 35 + distance;
  const escape = distance <= 90;
  const chase = distance > 150;
  return <div className="arena-demo">
    <label>Odległość od gracza
      <input type="range" min="0" max="220" value={distance} onChange={event=>setDistance(Number(event.target.value))}/>
    </label>
    <output aria-live="polite">{distance} px · {escape ? 'ESCAPE → ucieka' : chase ? 'CHASE → goni' : 'STOP → stoi'}</output>
    <svg viewBox="0 0 300 76" role="img" aria-label="Gracz z lewej. Przesuwaj wroga suwakiem lub klawiszami strzałek.">
      <path d="M35 29H255" stroke="#88a4b9" strokeWidth="2"/>
      {[90,150].map(d=><g key={d}>
        <path d={`M${35+d} 7V53`} stroke="#a2c6db" strokeDasharray="3 3"/>
        <text x={35+d} y="67">{d} px</text>
      </g>)}
      <circle cx="35" cy="29" r="13" fill="#68f3de"/>
      <text x="35" y="67">Gracz</text>
      <rect x={x-8} y="21" width="16" height="16" rx="3" fill="#ff9877"/>
      {(escape||chase)&&<path d="M12 0H34L27 -7M34 0L27 7" transform={`translate(${x} 29) scale(${escape?1:-1} 1)`} fill="none" stroke="#fff" strokeWidth="3"/>}
    </svg>
    <small>Przesuń kwadrat suwakiem. Na przekątnej też liczą się obie osie. Dla dx = 54 i dy = 72 odległość √(54² + 72²) wynosi 90 px.</small>
  </div>;
}

function CameraDemo() {
  const [shift, setShift] = useState(0);
  return <div className="arena-demo">
    <label>Początek widoku X
      <input type="range" min="0" max="160" value={shift} onChange={event=>setShift(Number(event.target.value))}/>
    </label>
    <output>Wróg na ekranie X = 680 − {shift} = {680-shift} px</output>
    <svg className="arena-camera" viewBox="-80 -44 960 590" role="img" aria-label="Pozycja wroga w świecie jest stała. Przesuwanie kamery odsłania wroga z prawej strony.">
      <rect x={shift} width="640" height="480" fill="#214762" stroke="#84e0d1" strokeWidth="4"/>
      <g transform={`translate(${shift} 0)`}>
        <text x="320" y="-10">Widok 640 × 480</text>
        <text x="75" y="50">HP 8 / 8</text>
        <circle cx="320" cy="240" r="18" fill="#68f3de"/>
        <text x="320" y="315">Gracz</text>
      </g>
      <rect x="664" y="224" width="32" height="32" fill="#ff9877"/>
      <text x="680" y="186">Wróg</text>
      <text x="680" y="530">X świata = 680</text>
    </svg>
    <small>Przykład dla prawego boku. Wróg zostaje w punkcie (680, 240). Przesuń kamerę w prawo. Licznik HP pozostaje w rogu widoku.</small>
  </div>;
}

export default function ShooterGuide({guide,index,setIndex}) {
  const step = guide.steps[index];
  const api = gameLabApi.find(item=>item.name===step.api);
  return <section className="arena-guide" aria-label={guide.title}>
    <h3>{guide.title}</h3>
    <p>W Playgroundzie zapisz swoją grę przez <strong>Eksportuj JSON</strong>. Wybierz <strong>Wczytaj Arenę strzelców</strong>. Gra uruchomi się automatycznie. Kliknij planszę. Poruszaj się klawiszami WASD, strzelaj spacją.</p>
    <nav aria-label="Kroki budowy strzelanki">
      {guide.steps.map((item,i)=><button type="button" key={item.title} onClick={()=>setIndex(i)}
        aria-current={index===i?'step':undefined}>{i+1}. {item.title}</button>)}
    </nav>
    <article key={index}>
      <h4><code>{step.file} → {step.method}()</code> <span>Game Dev · lekcja {step.lesson}</span></h4>
      <p>{step.text}</p>
      {step.demo ?
        <div className="arena-pair">
          {step.demo==='distance'?<DistanceDemo/>:<CameraDemo/>}
          <pre><code><Code code={step.code}/></code></pre>
        </div> : <pre><code><Code code={step.code}/></code></pre>}
      <p><strong>Sprawdź w grze</strong> · {step.effect}</p>
      <details><summary>Cały plik {step.file}</summary><pre><code><Code code={project.files[step.file]}/></code></pre></details>
      <details><summary title={api.description}>API · {api.name}</summary><p>{api.description}</p><code>{gameLabMembers[step.api].join(', ')}</code></details>
    </article>
  </section>;
}
