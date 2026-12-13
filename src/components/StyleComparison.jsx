import { useMemo, useState } from 'react';
import { cssGdTasks } from '../data/cssGdTasks.js';
import { inlineGameUiFonts } from '../data/gameUiTheme.js';
import { cssGdProject } from '../data/cssGdScene.js';
import './StyleComparison.css';

// Render only authored lesson material. Never run a student's scripts here.
function example(order, task, rules) {
  const { files } = cssGdProject(order, task, rules);
  return `<!doctype html><html lang="pl"><head><style>${inlineGameUiFonts(files['scena.css'])}
    ${rules}
    .cards { flex-wrap:nowrap; transform-origin:top center; }
    @media (max-width:740px) { .cards { width:710px; position:relative; left:50%; margin-left:-355px; transform:scale(.62); } }
    @media (max-width:465px) { .cards { transform:scale(.42); } }
    @media (max-width:315px) { .cards { transform:scale(.35); } }
    html { overflow:hidden } body::before { height:110px }
    @media (max-width:380px) { main { padding-inline:6px } .btn { padding:10px } }
    @media (prefers-reduced-motion:reduce) { .loading { animation:none } }
  </style></head><body>${task.html}</body></html>`;
}

export default function StyleComparison({ order, mode, title, text }) {
  const [cut, setCut] = useState(50);
  const task = cssGdTasks[order][mode];
  const [before, after] = useMemo(() => [
    example(order, task, task.cssStarter),
    example(order, task, task.cssSolution),
  ], [order, task]);
  return <section className="style-compare pilot-disclosure pilot-disclosure-body">
    <div>
      <strong>Jak działa CSS</strong>
      <h2>{title}</h2>
      <p>{text}</p>
      <p>Po lewej widzisz usterkę, po prawej efekt naprawy. Przesuń linię lub użyj strzałek.</p>
      {order === 6 && <p>Wybierz „Przed” lub „Po” i najedź na przycisk gry, żeby sprawdzić ruch.</p>}
      <div className="style-compare-controls">
        <button type="button" onClick={() => setCut(100)} aria-pressed={cut === 100}>Przed</button>
        <button type="button" onClick={() => setCut(50)} aria-pressed={cut === 50}>Porównaj</button>
        <button type="button" onClick={() => setCut(0)} aria-pressed={cut === 0}>Po</button>
      </div>
    </div>
    <div className="style-compare-stage" style={{'--cut':cut+'%'}} data-scene={order} data-end={cut === 0 || cut === 100}>
      <iframe sandbox="" tabIndex={-1} title="Po naprawie" srcDoc={after} />
      <iframe sandbox="" tabIndex={-1} title="Przed naprawą" srcDoc={before} />
      <span aria-hidden="true">↔</span>
      <input type="range" min="0" max="100" value={cut} aria-label="Porównaj wygląd przed i po naprawie"
        aria-valuetext={`Przed naprawą ${cut}%, po naprawie ${100-cut}%`}
        onChange={event => setCut(Number(event.target.value))} />
    </div>
  </section>;
}
