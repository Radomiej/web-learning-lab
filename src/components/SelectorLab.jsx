import { useState } from 'react';
import './SelectorLab.css';

const lessons = {
  css: { group: 'news', tag: 'p', special: 'hot', id: 'today', names: ['Kino', 'Koncert', 'Teatr', 'Muzeum'] },
  'css-gd': { group: 'bag', tag: 'li', special: 'rare', id: 'quest', names: ['Mapa', 'Kryształ', 'Klucz', 'Runy'] },
};

// Only the authored HTML is parsed. The learner supplies a selector, never markup.
function inspect(lines, selector) {
  const tree = document.createElement('template');
  tree.innerHTML = lines.join('');
  try {
    const matches = tree.content.querySelectorAll(selector);
    return [...tree.content.querySelectorAll('*')].map(node => [...matches].includes(node));
  } catch {
    return null;
  }
}

export default function SelectorLab({ track, step }) {
  const { group, tag, special, id, names } = lessons[track];
  const wrapper = track === 'css' ? 'section' : 'ul';
  const lines = [
    `<${wrapper} class="${group}">`,
    `<${tag} class="item">${names[0]}</${tag}>`,
    `<${tag} class="item ${special}" title="Bonus">${names[1]}</${tag}>`,
    `<${tag} id="${id}">${names[2]}</${tag}>`,
    `</${wrapper}>`,
    `<span class="${special}">${names[3]}</span>`,
  ];
  const examples = [
    [tag, `Bez znaku na początku szukasz nazwy znacznika. Pasują wszystkie trzy elementy <${tag}>.`],
    ['item', 'To nazwa znacznika. W tym HTML nie ma <item>. Dodaj kropkę, żeby szukać klasy.'],
    ['.item', 'Kropka oznacza klasę. W class="item ' + special + '" są dwie klasy, więc drugi element też pasuje.'],
    ['#item', 'Po # przeglądarka szuka id="item". Sama klasa o tej nazwie nie wystarczy.'],
    ['#' + id, 'Znak # wskazuje id. W całym dokumencie tylko jeden element powinien mieć taki identyfikator.'],
    ['.' + special, 'Ta klasa występuje w dwóch różnych znacznikach. Oba pasują.'],
    ['.item.' + special, 'Bez spacji oba warunki dotyczą tego samego elementu. Musi mieć obie klasy.'],
    ['.item .' + special, 'Spacja oznacza „wewnątrz”. Żaden element z klasą item nie zawiera kolejnego elementu z klasą ' + special + '.'],
    ['.' + group + ' .' + special, 'Czytaj od prawej. Znajdź klasę ' + special + ', potem sprawdź, czy któryś z jej przodków ma klasę ' + group + '.'],
    ['.item[title]', 'Nawiasy sprawdzają obecność atrybutu. Ten sam element musi mieć klasę item i atrybut title.'],
  ];
  const [value, setValue] = useState([tag, '.' + special, ''][step]);
  const selector = value.trim();
  const hits = selector && inspect(lines, selector);
  const count = hits && hits.filter(Boolean).length;
  const success = count === 1 && hits[2];
  const explanation = examples.find(([key]) => key === selector)?.[1];
  const message = !selector ? 'Wpisz sam selektor. Klamry i kolor są już gotowe.'
    : !hits ? 'Sprawdź zapis. Wpisz tylko selektor, bez klamer i deklaracji.'
    : step === 2 && success ? 'Trafione! Tylko „' + names[1] + '” zmienia kolor. Spróbuj teraz innego zapisu, który da ten sam efekt.'
    : explanation || (count === 0 ? 'Brak dopasowań. Sprawdź wielkość liter, kropkę i znak #.'
    : step === 2 ? (hits[2] ? 'Wybierasz też inne elementy. Dodaj drugi warunek.' : 'Sprawdź klasy w wierszu z napisem „' + names[1] + '”.')
    : 'Porównaj zaznaczone wiersze z warunkami w selektorze.');
  return <section className="selector-lab pilot-disclosure pilot-disclosure-body" aria-label="Ćwiczenie z selektorów">
    <h2>{['Które elementy wybiera CSS?', 'Co zmienia jedna spacja?', 'Napisz własny selektor'][step]}</h2>
    <p>{[
      'Selektor przed klamrą wskazuje, co zmieniasz. W klamrach zapisujesz, jak ma to wyglądać. Zanim klikniesz .item, policz elementy z klasą item.',
      'W HTML spacja rozdziela nazwy klas. W selektorze CSS oznacza, że szukasz elementu wewnątrz innego. Porównaj przyciski z dwiema kropkami.',
      'Wybierz tylko „' + names[1] + '”. Zwróć uwagę, że „' + names[3] + '” ma jedną z tych samych klas. Jak zawęzisz wybór?',
    ][step]}</p>
    {step < 2 && <div className="selector-options">{examples.slice(step ? 5 : 0, step ? 10 : 5).map(([key]) =>
      <button type="button" key={key} aria-pressed={selector === key} onClick={() => setValue(key)}>{key}</button>)}</div>}
    <div className="selector-rule">
      <input aria-label="Selektor CSS" value={value} onChange={event => setValue(event.target.value)} placeholder="Twój selektor" spellCheck={false} autoCapitalize="none" maxLength={100} />
      <code>{'{ color: teal; }'}</code>
    </div>
    <div className="selector-lines">{lines.map((line, i) => {
      const match = i !== 4 && hits?.[i === 5 ? 4 : i];
      return <div key={line} className={match ? 'is-hit' : ''}>
        <b>{match ? '✓' : ''}</b><code style={{ paddingLeft: i > 0 && i < 4 ? '1.2em' : 0 }}>{line}</code>
      </div>;
    })}</div>
    <div className="selector-response" role="status">{hits && <strong>Dopasowania · {count}</strong>} {message}</div>
  </section>;
}
