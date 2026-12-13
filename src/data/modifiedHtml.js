// Modified variants for the HTML track (lessons 101–109). Each builds on the
// guided solution with one concrete extension that previews the independent
// task's theme. Starter = guided example + TODO marker; solution = full example.
export const modifiedHtml = {
  1: {
    title: 'Stopka strony',
    goal: 'Trzy sekcje mają wspólnego autora. Gdzie umieścisz podpis, żeby dotyczył całej strony? Dodaj po głównej treści stopkę z akapitem „Autor: Ola”.',
    starter: '<main><h1>Moja strona</h1><section id="html"><h2>HTML</h2><p>Struktura</p></section><section id="css"><h2>CSS</h2><p>Wygląd</p></section><section id="js"><h2>JavaScript</h2><p>Zachowanie</p></section></main>\n<!-- TODO: dodaj <footer> z akapitem <p> z podpisem autora -->',
    solution: '<main><h1>Moja strona</h1><section id="html"><h2>HTML</h2><p>Struktura</p></section><section id="css"><h2>CSS</h2><p>Wygląd</p></section><section id="js"><h2>JavaScript</h2><p>Zachowanie</p></section></main><footer><p>Autor: Ola</p></footer>',
    requirements: [
      ['body > footer > p', 'Po zamknięciu `</main>` dodaj `<footer>`, a w nim `<p>` z podpisem.'],
      ['footer > p', 'W `<footer>` umieść `<p>` z tekstem „Autor: Ola”.'],
    ],
    textChecks: [['footer > p', 'Autor: Ola', 'Stopka ma zawierać podpis „Autor: Ola”.']],
  },
  2: {
    title: 'Opis strony dla wyszukiwarki',
    goal: 'Karta przeglądarki ma już tytuł. Dodaj opis „Moja pierwsza strona” dla wyszukiwarki. Tekst nie powinien pojawić się w treści strony.',
    starter: '<!doctype html><html lang="pl"><head><meta charset="UTF-8"><title>Moja strona</title>\n<!-- TODO: dodaj <meta name="description" content="..."> -->\n</head><body><main><h1>Witaj!</h1></main></body></html>',
    solution: '<!doctype html><html lang="pl"><head><meta charset="UTF-8"><meta name="description" content="Moja pierwsza strona"><title>Moja strona</title></head><body><main><h1>Witaj!</h1></main></body></html>',
    requirements: [
      ['head > meta[name="description"][content]:not([content=""])', 'W `<head>` dodaj `<meta name="description" content="…">` z niepustym opisem strony.'],
      ['head > title', 'Zachowaj `<title>` z tytułem karty.'],
    ],
    textChecks: [],
  },
  3: {
    title: 'Fragment kodu w tekście',
    goal: 'W poradniku pokaż słowo for jako kod w zdaniu. Potem dodaj osobny blok kodu z zachowaniem wcięć. Czym różnią się te dwa miejsca?',
    starter: '<main><h1>Poradnik</h1><section><h2>Pierwszy krok</h2><p><strong>Ważne:</strong> pracuj <em>uważnie</em>.</p><hr><p>H<sub>2</sub>O i m<sup>2</sup><br>Nowa linia</p><!-- TODO: dodaj <p> z <code>for</code> i blok <pre><code> --></section></main>',
    solution: '<main><h1>Poradnik</h1><section><h2>Pierwszy krok</h2><p><strong>Ważne:</strong> pracuj <em>uważnie</em>.</p><hr><p>H<sub>2</sub>O i m<sup>2</sup><br>Nowa linia</p><p>Użyj pętli <code>for</code> w JavaScript.</p><pre><code>for (let i = 0; i < 3; i++) {}</code></pre></section></main>',
    requirements: [
      ['section > p > code', 'W `<section>` dodaj `<p>` z fragmentem kodu w `<code>` (np. `for`).'],
      ['section > pre > code', 'Dodaj blok `<pre>` z `<code>` — dla wielowierszowego fragmentu kodu.'],
    ],
    textChecks: [['section > p > code', 'for', 'Inline `<code>` ma zawierać fragment kodu, np. „for”.']],
  },
  4: {
    title: 'Podlista w krokach',
    goal: 'Jeden numerowany krok ma kilka podzadań bez numeracji. Dodaj je tak, żeby główna lista zachowała liczbę kroków.',
    starter: '<main><h1>Plan nauki</h1><ul><li>HTML<ul><li>Semantyka</li></ul></li></ul><ol><li>Przeczytaj</li><li>Przećwicz<!-- TODO: dodaj <ul> z <li> w tym <li> --></li></ol><dl><dt>DOM</dt><dd>Drzewo dokumentu</dd></dl></main>',
    solution: '<main><h1>Plan nauki</h1><ul><li>HTML<ul><li>Semantyka</li></ul></li></ul><ol><li>Przeczytaj</li><li>Przećwicz<ul><li>Strona z kodem</li></ul></li></ol><dl><dt>DOM</dt><dd>Drzewo dokumentu</dd></dl></main>',
    requirements: [
      ['ol > li > ul > li', 'W jednym kroku `<ol>` umieść podlistę `<ul>` z punktem `<li>` — zagnieżdżona lista w elemencie listy.'],
    ],
    textChecks: [['ol > li > ul > li', 'Strona z kodem', 'Podlista ma zawierać punkt „Strona z kodem”.']],
  },
  5: {
    title: 'Link do sekcji o nas',
    goal: 'Obok linku Kontakt dodaj w nawigacji „O nas”. Kliknięcie ma prowadzić do nowej sekcji o identyfikatorze o-nas w tym samym dokumencie. Co musi się zgadzać po obu stronach?',
    starter: '<nav><ul><li><a href="#kontakt">Kontakt</a></li><li><a href="https://developer.mozilla.org/" target="_blank" rel="noopener">Dokumentacja</a></li></ul></nav><main><section id="kontakt"><h1>Kontakt</h1></section><!-- TODO: link #o-nas w nav i <section id="o-nas"> --></main>',
    solution: '<nav><ul><li><a href="#kontakt">Kontakt</a></li><li><a href="#o-nas">O nas</a></li><li><a href="https://developer.mozilla.org/" target="_blank" rel="noopener">Dokumentacja</a></li></ul></nav><main><section id="kontakt"><h1>Kontakt</h1></section><section id="o-nas"><h1>O nas</h1></section></main>',
    requirements: [
      ['nav a[href="#o-nas"]', 'W `<nav>` dodaj link `<a href="#o-nas">` prowadzący do nowej sekcji.'],
      ['main > section#o-nas', 'Dodaj `<section id="o-nas">` — element, do którego prowadzi link.'],
    ],
    textChecks: [['section#o-nas > h1', 'O nas', 'Sekcja `o-nas` ma mieć nagłówek „O nas”.']],
  },
  6: {
    title: 'Drugi obraz z lazy loading',
    goal: 'Pierwsza ilustracja jest widoczna od razu. Drugą umieść w osobnej figurze i pozwól przeglądarce odłożyć jej ładowanie. Podaj opis i oba wymiary, żeby układ nie skakał.',
    starter: '<main><figure><img src="/course-assets/04-flexbox-grid.svg" alt="Schemat układów Flexbox i Grid" width="240" height="160"><figcaption>Układy CSS</figcaption></figure><!-- TODO: drugi <figure> z <img loading="lazy"> --><video controls><source src="film.mp4" type="video/mp4"></video><audio controls><source src="dzwiek.mp3" type="audio/mpeg"></audio></main>',
    solution: '<main><figure><img src="/course-assets/04-flexbox-grid.svg" alt="Schemat układów Flexbox i Grid" width="240" height="160"><figcaption>Układy CSS</figcaption></figure><figure><img src="/course-assets/04-flexbox-grid.svg" alt="Drugi schemat" width="240" height="160" loading="lazy"><figcaption>Drugi schemat</figcaption></figure><video controls><source src="film.mp4" type="video/mp4"></video><audio controls><source src="dzwiek.mp3" type="audio/mpeg"></audio></main>',
    requirements: [
      ['main > figure:nth-of-type(2) > img[alt]:not([alt=""])[width][height][loading="lazy"]', 'Drugi `<figure>` ma zawierać `<img>` z `alt`, `width`, `height` i `loading="lazy"`.'],
      ['main > figure:nth-of-type(2) > figcaption', 'Pod drugim obrazem dodaj podpis w `<figcaption>`.'],
    ],
    textChecks: [],
  },
  7: {
    title: 'Nagłówek przez dwie kolumny',
    goal: 'Obie kolumny tabeli mają mieć jeden wspólny nagłówek nad dotychczasowymi nazwami. Ile komórek potrzebujesz w nowym pierwszym wierszu nagłówka?',
    starter: '<table><caption>Plan tygodnia</caption><thead><tr><th scope="col">Dzień</th><th scope="col">Godziny</th></tr></thead><tbody><tr><th scope="row">Poniedziałek</th><td>2</td></tr></tbody><tfoot><tr><th scope="row">Suma</th><td>2</td></tr></tfoot></table>\n<!-- TODO: dodaj w <thead> pierwszy wiersz z <th colspan="2"> -->',
    solution: '<table><caption>Plan tygodnia</caption><thead><tr><th colspan="2">Plan tygodnia</th></tr><tr><th scope="col">Dzień</th><th scope="col">Godziny</th></tr></thead><tbody><tr><th scope="row">Poniedziałek</th><td>2</td></tr></tbody><tfoot><tr><th scope="row">Suma</th><td>2</td></tr></tfoot></table>',
    requirements: [
      ['thead > tr:first-child > th[colspan="2"]', 'W pierwszym wierszu `<thead>` dodaj `<th colspan="2">` obejmujący dwie kolumny.'],
    ],
    textChecks: [['thead > tr:first-child > th[colspan="2"]', 'Plan tygodnia', 'Zgrupowany nagłówek ma tekst „Plan tygodnia”.']],
  },
  8: {
    title: 'Pole liczbowe z zakresem',
    goal: 'Zgłoszenie ma obejmować od 1 do 6 osób. Dodaj wymagane pole liczbowe o nazwie i identyfikatorze seats. Kliknięcie etykiety „Miejsca” ma ustawić fokus. Wypróbuj 0, 1 i 7.',
    starter: '<form><fieldset><legend>Zgłoszenie</legend><label for="email">E-mail</label><input id="email" name="email" type="email" required><label for="topic">Temat</label><select id="topic" name="topic"><option>HTML</option></select><label for="message">Wiadomość</label><textarea id="message" name="message" required></textarea><!-- TODO: label #seats + input type="number" min=1 max=6 required --><button type="submit">Wyślij</button></fieldset></form>',
    solution: '<form><fieldset><legend>Zgłoszenie</legend><label for="email">E-mail</label><input id="email" name="email" type="email" required><label for="topic">Temat</label><select id="topic" name="topic"><option>HTML</option></select><label for="seats">Miejsca</label><input id="seats" name="seats" type="number" min="1" max="6" required><label for="message">Wiadomość</label><textarea id="message" name="message" required></textarea><button type="submit">Wyślij</button></fieldset></form>',
    requirements: [
      ['label[for="seats"]', 'Dodaj etykietę `<label for="seats">Miejsca</label>`.'],
      ['input#seats[type="number"][name="seats"][min="1"][max="6"][required]', 'Dodaj `<input id="seats" name="seats" type="number" min="1" max="6" required>`.'],
    ],
    textChecks: [['label[for="seats"]', 'Miejsca', 'Etykieta pola ma czytać „Miejsca”.']],
  },
  9: {
    title: 'Rozwijana odpowiedź',
    goal: 'W sekcji Wydarzenia pokaż pytanie. Akapit z odpowiedzią ma się rozwijać także po naciśnięciu Enter, bez JavaScriptu. Wybierz natywny element HTML.',
    starter: '<header><nav><a href="#main">Do treści</a></nav></header><main id="main"><h1>Aktualności</h1><section><h2>Wydarzenia</h2><article><h3>Warsztaty</h3><time datetime="2026-10-01">1 października</time><p>Zapraszamy!</p></article><!-- TODO: dodaj <details><summary>…</summary><p>…</p></details> --></section><aside><h2>Powiązane</h2></aside></main><footer>Kontakt</footer>',
    solution: '<header><nav><a href="#main">Do treści</a></nav></header><main id="main"><h1>Aktualności</h1><section><h2>Wydarzenia</h2><article><h3>Warsztaty</h3><time datetime="2026-10-01">1 października</time><p>Zapraszamy!</p></article><details><summary>Kiedy są warsztaty?</summary><p>W sobotę o 10:00.</p></details></section><aside><h2>Powiązane</h2></aside></main><footer>Kontakt</footer>',
    requirements: [
      ['section > details > summary', 'Dodaj `<details>` z pytaniem w `<summary>`.'],
      ['section > details > p', 'W `<details>` po `<summary>` dodaj odpowiedź w `<p>`.'],
    ],
    textChecks: [['details > summary', 'Kiedy są warsztaty?', 'Pytanie w `<summary>` ma czytać „Kiedy są warsztaty?”.']],
  },
};
