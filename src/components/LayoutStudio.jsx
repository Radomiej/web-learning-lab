import {useState} from 'react';
import {layoutBridge} from '../data/layoutStudio.js';
import './LayoutStudio.css';

function scene(task, css) {
  const html = task.starter.files['index.html'];
  const body = html.slice(html.indexOf('<main>'),html.indexOf('</main>')+7);
  return `<!doctype html><html lang="pl"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><style>${css.replace(/<\/style/gi,'')}</style>${body}</html>`;
}

export default function LayoutStudio({task, order, css}) {
  const [narrow,setNarrow]=useState(false);
  return <section className="layout-studio pilot-disclosure pilot-disclosure-body" aria-label="Porównanie układów">
    <strong>Atlas tras · {task.title}</strong>
    <p>{layoutBridge(order)}</p>
    <div className="studio-width">
      {[false,true].map(value=><button type="button" key={String(value)} aria-pressed={narrow===value} onClick={()=>setNarrow(value)}>{value?'Wąski ekran':'Szeroki ekran'}</button>)}
    </div>
    <div className="studio-pair" data-narrow={narrow} style={{'--scene-height':order===302?'378px':'238px'}}>
      {[['Twój CSS',css],['Cel',task.solution.files['styles.css']]].map(([label,rules])=>
        <div key={label}><b>{label}</b><iframe title={label+' · Atlas tras'} sandbox="" srcDoc={scene(task,rules)}/></div>)}
    </div>
    <p>{task.prompt}</p>
  </section>;
}
