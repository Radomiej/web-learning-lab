import { useState } from 'react';
import './PhpTemplateLab.css';

export function templateExample(kind, count, repeatList) {
  const values = ['Las', 'Rzeka', 'Góry'].slice(0, count);
  const each = kind === 'foreach';
  const data = each ? `<?php $trasy = ${JSON.stringify(values)}; ?>` : `<?php $ile = ${count}; ?>`;
  const start = each ? '<?php foreach ($trasy as $trasa): ?>' : '<?php for ($i = 1; $i <= $ile; $i++): ?>';
  const item = each ? '<li><?= htmlspecialchars($trasa) ?></li>' : '<li>Trasa <?= $i ?></li>';
  const end = each ? '<?php endforeach; ?>' : '<?php endfor; ?>';
  const lines = repeatList
    ? [data, start, '  <ul>', '    ' + item, '  </ul>', end]
    : [data, '<ul>', '  ' + start, '    ' + item, '  ' + end, '</ul>'];
  const labels = each ? values : values.map((_, i) => 'Trasa ' + (i + 1));
  return { lines, labels, file: '<!doctype html>\n<html lang="pl">\n<meta charset="UTF-8">\n<title>Trasy</title>\n<body>\n' + lines.join('\n') + '\n</body>\n</html>\n' };
}

export default function PhpTemplateLab({ kind }) {
  const [count, setCount] = useState(3);
  const [repeatList, setRepeatList] = useState(false);
  const [pass, setPass] = useState(1);
  const { lines, labels, file } = templateExample(kind, count, repeatList);
  const each = kind === 'foreach';
  const finished = pass > count;
  const items = labels.slice(0, pass).map(label => `<li>${label}</li>`);
  const html = repeatList ? items.map(item => `<ul>${item}</ul>`) : ['<ul>', ...items.map(item => '  ' + item), ...(finished ? ['</ul>'] : [])];
  return <section className="php-template pilot-disclosure pilot-disclosure-body" aria-label="Pętla w pliku PHP">
    <h2>Jedna lista czy kilka list?</h2>
    <p>W pliku <code>index.php</code> zapisz stałą część strony raz. Między <code>:</code> a <code>end{kind};</code> umieść to, co ma się powtarzać. <code>?&gt;</code> przełącza na HTML. Pętla nadal trwa.</p>
    <div className="pt-controls">
      <label>Liczba tras <select value={count} onChange={event => { setCount(Number(event.target.value)); setPass(1); }}>
        {[0,1,2,3].map(n => <option key={n}>{n}</option>)}
      </select></label>
      {[false,true].map(whole => <button type="button" key={String(whole)} aria-pressed={whole === repeatList} onClick={() => setRepeatList(whole)}>
        {whole ? 'Powtarzaj całą listę' : 'Powtarzaj tylko wiersz'}
      </button>)}
    </div>
    <div className="pt-panes">
      <div><strong>index.php · na serwerze</strong><pre>{lines.map((line,i) =>
        <code key={i} className={i === 3 || (repeatList && [2,4].includes(i)) ? 'pt-repeat' : ''}>{line}</code>)}</pre></div>
      <div><strong>{finished ? 'Gotowy HTML' : 'HTML po tym obrocie'}</strong>
        <pre>{html.length ? html.map((line,i) => <code key={i} className={!finished && i === html.length - 1 ? 'pt-new' : ''}>{line}</code>) : 'Brak HTML listy'}</pre>
      </div>
    </div>
    <div className="pt-controls">
      <button type="button" disabled={pass === 1} onClick={() => setPass(pass - 1)}>Wstecz</button>
      <button type="button" disabled={finished} onClick={() => setPass(pass + 1)}>{pass < count ? 'Następny obrót' : 'Zakończ pętlę'}</button>
      <a href={'data:application/octet-stream;charset=utf-8,' + encodeURIComponent(file)} download="index.php">Pobierz index.php</a>
    </div>
    <p role="status">{finished
      ? <><b>Koniec. </b>{count === 0 && 'Pętla nie wykonała ani jednego obrotu. '}Liczba list <b>{repeatList ? count : 1}</b>, liczba wierszy <b>{count}</b>. {repeatList ? 'Oba znaczniki ul są w pętli. Przenieś je poza nią, żeby zachować jedną listę.' : 'Znaczniki ul otaczają całą pętlę. Przeglądarka dostaje sam HTML.'}</>
      : <><b>Obrót {pass} z {count} · </b><code>{each ? `$trasa = "${labels[pass-1]}"` : `$i = ${pass}`}</code>. {each ? 'Po as podajesz nazwę dla jednej wartości z tablicy. htmlspecialchars chroni tekst przed interpretacją jako HTML.' : 'Po każdym wierszu $i++ zwiększa licznik o jeden. Przed kolejnym obrotem PHP sprawdzi warunek.'}</>}</p>
    <details><summary>Jak odczytać znaki i uruchomić plik u siebie?</summary>
      <p><code>&lt;?php</code> rozpoczyna kod PHP. <code>&lt;?=</code> wypisuje wartość tak jak <code>&lt;?php echo</code>. Po <code>?&gt;</code> możesz znów pisać HTML. Zielone tło wskazuje powtarzany fragment.</p>
      <p>Zapisz plik w osobnym folderze. Jeśli masz PHP, w tym folderze uruchom <code>php -S localhost:8000</code> i otwórz <code>http://localhost:8000</code>. Zmień dane w pliku i odśwież stronę. Dwuklik w plik nie uruchamia PHP.</p>
    </details>
  </section>;
}
