const paths = {
  html:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  'html-gd':'M3 5h18v14H3zM3 9h18M7 12l-2 2 2 2m4-4 2 2-2 2m6-2h1',
  css:'M10 14 20 3q2-1 1 2L12 16M10 14c-6-2-4 5-8 6 6 2 11-1 8-6Z',
  'css-gd':'M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l4-4 4 4-4 4Z',
  layout:'M3 4h18v16H3zM3 9h18M10 9v11',
  js:'M8 3Q5 3 5 6v3q0 3-3 3 3 0 3 3v3q0 3 3 3M16 3q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3',
  react:'M2 12a10 4 0 1 0 20 0 10 4 0 1 0-20 0M7 3.34a10 4 60 1 0 10 17.32A10 4 60 1 0 7 3.34M17 3.34a10 4 120 1 0-10 17.32A10 4 120 1 0 17 3.34M12 12h.01',
  php:'M3 4h18v6H3zM3 14h18v6H3zM7 7h.1M7 17h.1',
  'game-dev':'M7 7h10q3 0 4 4l1 6q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6Q4 7 7 7ZM7 9v4m-2-2h4m7-1h.1m2 2h.1',
  playground:'M3 5h18v14H3zM10 9l5 3-5 3Z',
  fundamentals:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  objects:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10',
  inheritance:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
  algorithms:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
  swing:'M3 4h18v16H3zM3 8h18M8 12h8v4H8z',
  database:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  biblioteka:'M3 4h5v16H3zM8 4h5v16H8zM14 6l4-1 4 14-4 1z',
  sklep:'M2 3h3l3 13h11l3-9H6M9 20h.1M18 20h.1',
  szkola:'m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
  kino:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4',
  exam:'M9 4H5v17h14V4h-4M9 2h6v5H9zM8 13l3 3 5-6',
  generator:'M4 3h16v18H4zM8 8h8M8 12h3m4 0v6m-3-3h6',
  history:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
  help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  settings:'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
  delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  menu:'M3 6h18M3 12h18M3 18h18',
  chevron:'m6 9 6 6 6-6',
  check:'m4 12 5 5L20 6',
};

export function LabIcon({name,size=20}) {
  return <svg className="lab-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name] || paths.database}/>
  </svg>;
}

export default function LabNavigation({groups, groupId, onGroupChange, lessons, lessonId, onLessonChange, completed, database=false}) {
  const group = groups.find(g=>g.id===groupId) || groups[0];
  const choices = lessons.filter(l=>(database?l.datasetId:l.track)===group?.id);
  const current = choices.find(l=>l.id===lessonId) || choices[0];
  const label = database ? 'Baza danych' : 'Ścieżka nauki';
  const number = lesson => String(lesson.order).padStart(2,'0');
  return <div className="lab-navigation">
    <details className="lab-path" onKeyDown={event=>{
      if(event.key==='Escape'){
        event.currentTarget.open=false;
        event.currentTarget.querySelector('summary').focus();
      }
    }}>
      <summary aria-label={database?'Wybierz bazę danych':'Wybierz ścieżkę'} aria-description={group?.label}>
        <span className="lab-path-symbol"><LabIcon name={group?.id} size={29}/></span>
        <small>{label}</small><strong>{group?.label}</strong>
        <LabIcon name="chevron"/>
      </summary>
      <div className="lab-path-options" onKeyDown={event=>{
        const buttons = [...event.currentTarget.querySelectorAll('button')];
        const index = buttons.indexOf(event.target);
        const next = {ArrowDown:index+1,ArrowUp:index-1,Home:0,End:buttons.length-1}[event.key];
        if(typeof next==='number'){
          event.preventDefault();
          buttons[(next+buttons.length)%buttons.length]?.focus();
        }
      }} role={database?'group':'tablist'} aria-label={database?'Wybór bazy danych':'Ścieżki nauki'}>
        {groups.map(item=>{
          const active=item.id===group?.id;
          return <button type="button" key={item.id} role={database?'button':'tab'}
            aria-selected={database?undefined:active} aria-pressed={database?active:undefined}
            onClick={event=>{
              const menu=event.currentTarget.closest('details');
              menu.open=false;
              menu.querySelector('summary').focus();
              if(!active) onGroupChange(item.id);
            }}>
            <LabIcon name={item.id}/>
            <span>{item.label}{item.level&&<small>{item.level}</small>}</span>
            {database ? active&&<LabIcon name="check"/> : <small>{lessons.filter(l=>l.track===item.id).length}</small>}
          </button>;
        })}
      </div>
    </details>
    {current && group.id!=='playground' && <label className="lab-lesson">
      <span className="lab-lesson-label">Lekcja · <b>{group.label}</b></span>
      <span className="lab-lesson-field">
        <select aria-label="Wybierz lekcję" value={current.id} onChange={event=>onLessonChange(event.target.value)}>
          {choices.map(lesson=><option key={lesson.id} value={lesson.id}>{number(lesson)} · {lesson.title}{completed(lesson)?' ✓':''}</option>)}
        </select>
        <span aria-hidden="true">{number(current)} · {current.title}{completed(current)?' ✓':''}</span>
        <LabIcon name="chevron" size={18}/>
      </span>
    </label>}
  </div>;
}
