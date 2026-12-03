import {skillRecipes} from '../skillRecipes.js';
import {Code} from './CodeExample.jsx';

export function SkillCookbook({language='javascript',project}) {
  const download=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='survivor-java.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section><h3>Skille i efekty krok po kroku</h3>
    <p>Własny komponent wybiera cel i moment działania. Komponenty silnika wykonują ruch oraz rysują efekt. Czas odnowienia podajemy w sekundach.</p>
    {skillRecipes.map(recipe=><details className="engine-guide-entry game-api-entry" key={recipe.id}>
      <summary><strong>{recipe.title}</strong></summary>
      <p>{recipe.text}</p>
      <pre><code><Code code={recipe[language]}/></code></pre>
      <p><strong>Efekt:</strong> {recipe.effect}</p>
    </details>)}
    {project&&<details className="engine-guide-entry game-api-entry"><summary><strong>Przykład: survival ze skrzynią i skillem</strong></summary>
      <p>WASD: ruch, Q: błyskawica, E: skrzynia, R: restart po przegranej. Broń strzela sama. Pobierz JSON i zaimportuj go we własnym projekcie; przed importem wyeksportuj swoją pracę.</p>
      <button type="button" className="button button--secondary" onClick={download}>Pobierz projekt survival</button>
      {Object.entries(project.files).map(([name,source])=><details key={name}><summary>{name}</summary><pre><code>{source}</code></pre></details>)}
    </details>}
  </section>;
}
