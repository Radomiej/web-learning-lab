export const title = 'WebLab · Karta wydarzenia';
const card = '<article class="event"><h2>Noc kodu</h2><p>Warsztaty</p><a href="#zapisy">Zapisz się</a></article>';
export const tasks = [
  {
    id:'event-heading', lessonTitle:'Struktura karty', file:'index.html',
    prompt:'Wewnątrz article dodaj nagłówek drugiego poziomu „Noc kodu” i pod nim akapit „Warsztaty”. Zachowaj klasę event.',
    starter:'<article class="event">\n  \n</article>',
    hint:'Sprawdź poziom nagłówka, kolejność i tekst obu elementów.',
    check(doc) {
      const heading = doc.querySelector('article.event > h2');
      return heading?.textContent.trim() === 'Noc kodu' && heading.nextElementSibling?.matches('p') &&
        heading.nextElementSibling.textContent.trim() === 'Warsztaty';
    },
  },
  {
    id:'event-link', lessonTitle:'Przejście do zapisów', file:'index.html',
    prompt:'Pod akapitem w karcie dodaj link „Zapisz się” prowadzący do sekcji o identyfikatorze zapisy.',
    starter:'<article class="event">\n  <h2>Noc kodu</h2>\n  <p>Warsztaty</p>\n</article>\n<section id="zapisy">Formularz</section>',
    hint:'Odnośnik do elementu na tej samej stronie zaczyna się od #.',
    check(doc) {
      const link = doc.querySelector('article.event > p + a[href="#zapisy"]');
      return Boolean(doc.querySelector('section#zapisy') && link?.textContent.trim() === 'Zapisz się');
    },
  },
  {
    id:'event-space', lessonTitle:'Odstęp w karcie', file:'styles.css',
    prompt:'Karta ma klasę event. Dodaj po 16 px wewnętrznego odstępu z każdej strony. Pozostałe artykuły mają zachować zerowy odstęp.',
    starter:'.event {\n  \n}',
    hint:'Wybierz klasę karty i odróżnij padding od margin.',
    check(doc, style) {
      return ['Top','Right','Bottom','Left'].every(side =>
        style('.event')['padding'+side] === '16px' && style('.other')['padding'+side] === '0px');
    },
  },
  {
    id:'event-emphasis', lessonTitle:'Wyróżnienie linku', file:'styles.css',
    prompt:'Nadaj tylko odnośnikowi w .event kolor #006d68 i grubość 700. Zachowaj zwykły wygląd odnośnika poza kartą.',
    starter:'.event { padding: 16px; }\n',
    hint:'Połącz selektor klasy z selektorem potomka. Porównaj link w karcie z drugim linkiem.',
    check(doc, style) {
      return style('.event a').color === 'rgb(0, 109, 104)' && style('.event a').fontWeight === '700' &&
        style('.other a').color === 'rgb(51, 65, 85)' && style('.other a').fontWeight === '400';
    },
  },
];

// Both preview and grading use the same inert document. No scripts or external requests.
function page(task, code) {
  const css = task.file === 'styles.css';
  const html = css ? card + '<article class="other"><a href="#pomoc">Pomoc</a></article>' : code;
  const rules = css ? code.replace(/</g, '\\3c ') : '';
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
    <style>body{font:16px system-ui}h2,p{margin:4px 0}.event{background:#e8f4f3}a{color:#334155}${rules}</style>${html}`;
}

export async function evaluate(task, code, submit) {
  const output = page(task, code);
  if (!submit) return { output };
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.hidden = true;
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Nie udało się otworzyć podglądu. Spróbuj ponownie.')), 5000);
      frame.onload = () => { clearTimeout(timer); resolve(); };
      frame.srcdoc = output;
      document.body.append(frame);
    });
    const doc = frame.contentDocument;
    const passed = Boolean(doc && task.check(doc, selector => frame.contentWindow.getComputedStyle(doc.querySelector(selector))));
    return { passed, message:'Sprawdź efekt w podglądzie.' };
  } finally { frame.remove(); }
}

export function Preview({ output }) {
  return <iframe sandbox="" title="Podgląd odpowiedzi" srcDoc={output} />;
}
