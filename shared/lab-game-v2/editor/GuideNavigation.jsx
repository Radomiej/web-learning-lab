const groups = [
  {label:'API', items:[['start','Szybki start'],['architecture','Architektura'],['components','Komponenty'],['api','API silnika']]},
  {label:'Assety', items:[['assets','Grafiki'],['animations','Animacje']]},
  {label:'Cookbooki', items:[['skills','Skille i efekty'],['genres','Jak tworzyć gry'],['ui','UI i przykłady'],['motion','Ruch i sekwencje']]},
];

export function GuideNavigation({section,onChange,language='javascript'}) {
  const normalize=id=>language==='java'?(id==='start'?'concept':id==='api'?'components':id):id;
  const visible=groups.map(group=>({...group,items:group.items.filter(([id])=>language!=='java'||id!=='components').map(([id,label])=>[normalize(id),language==='java'&&id==='api'?'Komponenty i API':label])}));
  const active=visible.find(group=>group.items.some(([id])=>id===section))||visible[0];
  return <>
    <nav className="engine-guide-nav game-api-nav" aria-label="Kategorie dokumentacji">
      {visible.map(group=><button type="button" key={group.label} className={active.label===group.label?'is-active':''} aria-current={active.label===group.label?'true':undefined} onClick={()=>onChange(group.items[0][0])}>{group.label}</button>)}
    </nav>
    <nav className="engine-guide-nav game-api-nav" aria-label={`Tematy: ${active.label}`}>
      {active.items.map(([id,label])=><button type="button" key={id} className={section===id?'is-active':''} aria-current={section===id?'page':undefined} onClick={()=>onChange(id)}>{label}</button>)}
    </nav>
  </>;
}
