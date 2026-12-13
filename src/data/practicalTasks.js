import {layoutScene} from './layoutStudio.js';
import { cssGdProject } from './cssGdScene.js';
import { createTask } from './lessonFactories.js';
import { htmlInstructions, htmlTaskIntro, htmlTaskHint } from './htmlInstructions.js';
import { htmlGdTasks, htmlGdTaskHint } from './htmlGdTasks.js';
import { cssGdTasks, cssGdTaskHint } from './cssGdTasks.js';
import { gameUiThemeCss } from './gameUiTheme.js';
import { independentHtml } from './independentHtml.js';
import { modifiedHtml } from './modifiedHtml.js';
import { lessonSequence } from './lessonNumbers.js';

const htmlExamples = {
  1: ['<main><h1>Moja strona</h1><section id="html"><h2>HTML</h2><p>Struktura</p></section><section id="css"><h2>CSS</h2><p>Wygląd</p></section><section id="js"><h2>JavaScript</h2><p>Zachowanie</p></section></main>', ['main > h1', '#html > p', '#css > p', '#js > p']],
  2: ['<!doctype html><html lang="pl"><head><meta charset="UTF-8"><title>Moja strona</title></head><body><main><h1>Witaj!</h1></main></body></html>', ['html[lang="pl"]', 'head > title', 'head > meta[charset="UTF-8"]', 'body > main > h1']],
  3: ['<main><h1>Poradnik</h1><section><h2>Pierwszy krok</h2><p><strong>Ważne:</strong> pracuj <em>uważnie</em>.</p><hr><p>H<sub>2</sub>O i m<sup>2</sup><br>Nowa linia</p></section></main>', ['main > h1', 'section > h2', 'p > strong', 'p > em', 'hr', 'sub', 'sup', 'br']],
  4: ['<main><h1>Plan nauki</h1><ul><li>HTML<ul><li>Semantyka</li></ul></li></ul><ol><li>Przeczytaj</li><li>Przećwicz</li></ol><dl><dt>DOM</dt><dd>Drzewo dokumentu</dd></dl></main>', ['ul > li', 'li > ul > li', 'ol > li', 'dl > dt', 'dl > dd']],
  5: ['<nav><ul><li><a href="#kontakt">Kontakt</a></li><li><a href="https://developer.mozilla.org/" target="_blank" rel="noopener">Dokumentacja</a></li></ul></nav><main><section id="kontakt"><h1>Kontakt</h1></section></main>', ['nav ul li a[href="#kontakt"]', '#kontakt', 'a[target="_blank"][rel~="noopener"]']],
  6: ['<main><figure><img src="/course-assets/04-flexbox-grid.svg" alt="Schemat układów Flexbox i Grid" width="240" height="160"><figcaption>Układy CSS</figcaption></figure><video controls><source src="film.mp4" type="video/mp4"></video><audio controls><source src="dzwiek.mp3" type="audio/mpeg"></audio></main>', ['figure > img[alt]:not([alt=""])[width][height]', 'figure > figcaption', 'video[controls] > source', 'audio[controls] > source']],
  7: ['<table><caption>Plan tygodnia</caption><thead><tr><th scope="col">Dzień</th><th scope="col">Godziny</th></tr></thead><tbody><tr><th scope="row">Poniedziałek</th><td>2</td></tr></tbody><tfoot><tr><th scope="row">Suma</th><td>2</td></tr></tfoot></table>', ['table > caption', 'thead th[scope="col"]', 'tbody th[scope="row"]', 'tbody td', 'tfoot td']],
  8: ['<form><fieldset><legend>Zgłoszenie</legend><label for="email">E-mail</label><input id="email" name="email" type="email" required><label for="topic">Temat</label><select id="topic" name="topic"><option>HTML</option></select><label for="message">Wiadomość</label><textarea id="message" name="message" required></textarea><button type="submit">Wyślij</button></fieldset></form>', ['form fieldset > legend', 'label[for="email"]', 'input#email[type="email"][name][required]', 'label[for="topic"]', 'select#topic > option', 'label[for="message"]', 'textarea#message[required]', 'button[type="submit"]']],
  9: ['<header><nav><a href="#main">Do treści</a></nav></header><main id="main"><h1>Aktualności</h1><section><h2>Wydarzenia</h2><article><h3>Warsztaty</h3><time datetime="2026-10-01">1 października</time><p>Zapraszamy!</p></article></section><aside><h2>Powiązane</h2></aside></main><footer>Kontakt</footer>', ['header > nav', 'a[href="#main"]', 'main#main > h1', 'section > h2', 'article > h3', 'time[datetime]', 'aside > h2', 'footer']],
};

// Each variant changes a concrete target, so copying the preceding solution
// does not complete the next exercise.
const stylePlans = {
  1: [['color', 'rgb(20, 80, 120)'], ['background-color', 'rgb(240, 248, 255)']],
  2: [['color', 'rgb(128, 0, 128)'], ['font-weight', '700']],
  3: [['font-size', '24px'], ['line-height', '36px'], ['text-align', 'center']],
  4: [['box-sizing', 'border-box'], ['padding-top', '24px'], ['border-top-style', 'solid'], ['border-top-width', '2px']],
  5: [['position', 'relative'], ['border-radius', '16px'], ['overflow-x', 'hidden']],
  6: [['transition-property', 'opacity'], ['transition-duration', '0.2s']],
};
const independentStyles = {
  1: ['Wyróżnienie komunikatu', 'Wyróżnij środkowy komunikat, nie zmieniając koloru pozostałych.', [['color', 'rgb(153, 27, 27)', '.item:nth-child(2)'], ['background-color', 'rgb(254, 226, 226)', '.item:nth-child(2)'], ['color', 'rgb(20, 80, 120)', '.item:first-child']]],
  2: ['Klasa kontra identyfikator', 'Nadaj wszystkim kartom wagę 400, ale ostatniej karcie (id="featured") wagę 700 i inny kolor. Przećwicz bardziej szczegółowy selektor.', [['font-weight', '400', '.item:first-child'], ['font-weight', '400', '.item:nth-child(2)'], ['font-weight', '700', '#featured'], ['color', 'rgb(180, 83, 9)', '#featured']]],
  3: ['Etykiety i tekst do czytania', 'Pierwszy element jest etykietą, a drugi opisem. Ustaw im różną typografię.', [['text-transform', 'uppercase', '.item:first-child'], ['letter-spacing', '2px', '.item:first-child'], ['font-size', '18px', '.item:nth-child(2)'], ['line-height', '27px', '.item:nth-child(2)'], ['text-align', 'left', '.item:nth-child(2)']]],
  4: ['Karta o stałej szerokości', 'Zmieść pierwszą kartę wraz z paddingiem i obramowaniem w 200 px. Drugiej dodaj odstęp zewnętrzny.', [['box-sizing', 'border-box', '.item:first-child'], ['width', '200px', '.item:first-child'], ['padding-left', '20px', '.item:first-child'], ['border-left-width', '4px', '.item:first-child'], ['margin-top', '16px', '.item:nth-child(2)']]],
  5: ['Znaczek w rogu karty', 'Kontener ma być punktem odniesienia, a ostatni element znaczkiem przypiętym do jego prawego górnego rogu.', [['position', 'relative'], ['position', 'absolute', '.item:last-child'], ['top', '8px', '.item:last-child'], ['right', '8px', '.item:last-child'], ['z-index', '2', '.item:last-child']]],
  6: ['Przejście transformacji', 'Przygotuj pierwszą kartę do płynnej zmiany transformacji: 300 ms, ease-in-out, bez opóźnienia. Tutaj oceniana jest konfiguracja przejścia, nie sam ruch.', [['transition-property', 'transform', '.item:first-child'], ['transition-duration', '0.3s', '.item:first-child'], ['transition-timing-function', 'ease-in-out', '.item:first-child'], ['transition-delay', '0s', '.item:first-child']]],
};
const layoutScenarios = {
  1: ['Wyśrodkowany rząd', 'Pionowy stos przycisków', 'Nawigacja na krańcach'],
  2: ['Zawijane etykiety', 'Odstępy w katalogu', 'Wiersze na pełnej wysokości'],
  3: ['Rosnące karty', 'Wyróżniona kolumna', 'Trzy równe udziały'],
  4: ['Przycisk przy dolnej krawędzi', 'Zmiana kolejności wizualnej', 'Długi tekst bez rozpychania'],
  5: ['Pasek narzędzi z odstępami', 'Kafelki z minimalną bazą', 'Pionowy panel akcji'],
  6: ['Siatka dwóch kolumn', 'Galeria trzech kolumn', 'Wiersze o ustalonej wysokości'],
  7: ['Nazwane obszary strony', 'Nagłówek przez dwie kolumny', 'Karta przez dwa wiersze'],
  8: ['Zawijane filtry', 'Elastyczne karty oferty', 'Kompaktowa siatka'],
};
const layoutPlans = {
  1: [
    [['display', 'flex'], ['flex-direction', 'row'], ['justify-content', 'center']],
    [['display', 'flex'], ['flex-direction', 'column'], ['align-items', 'center']],
    [['display', 'flex'], ['justify-content', 'space-between'], ['align-items', 'center']],
  ],
  2: [
    [['display', 'flex'], ['gap', '16px'], ['flex-wrap', 'wrap']],
    [['display', 'flex'], ['row-gap', '24px'], ['column-gap', '12px'], ['flex-wrap', 'wrap']],
    [['display', 'flex'], ['flex-wrap', 'wrap'], ['align-content', 'space-between'], ['height', '300px']],
  ],
  3: [
    [['display', 'flex'], ['flex-basis', '80px', '.item'], ['flex-grow', '1', '.item']],
    [['display', 'flex'], ['flex-grow', '2', '.item:first-child'], ['flex-shrink', '0', '.item:first-child'], ['flex-grow','1','.item:nth-child(2)'], ['flex-grow','1','.item:last-child']],
    [['display', 'flex'], ['flex-basis', '0%', '.item'], ['flex-grow', '1', '.item'], ['flex-shrink', '1', '.item']],
  ],
  4: [
    [['display', 'flex'], ['align-self', 'flex-end', '.item:last-child']],
    [['display', 'flex'], ['order', '-1', '.item:last-child']],
    [['display', 'flex'], ['min-width', '0px', '.item'], ['overflow-x', 'hidden', '.item']],
  ],
  5: [
    [['display', 'flex'], ['justify-content', 'flex-end'], ['align-items', 'center'], ['gap', '8px']],
    [['display', 'flex'], ['flex-wrap', 'wrap'], ['gap', '20px'], ['flex-basis', '120px', '.item']],
    [['display', 'flex'], ['flex-direction', 'column'], ['gap', '12px']],
  ],
  6: [
    [['display', 'grid'], ['grid-template-columns', '80px 80px'], ['gap', '12px']],
    [['display', 'grid'], ['grid-template-columns', '60px 60px 60px'], ['gap', '16px']],
    [['display', 'grid'], ['grid-template-columns', '100px 100px'], ['grid-template-rows', '80px 80px']],
  ],
  7: [
    [['display', 'grid'], ['grid-template-areas', '"header header" "side content"'], ['grid-area', 'header', '.item:first-child']],
    [['display', 'grid'], ['grid-column-start', '1', '.item:first-child'], ['grid-column-end', '3', '.item:first-child']],
    [['display', 'grid'], ['grid-row-start', '1', '.item:last-child'], ['grid-row-end', '3', '.item:last-child']],
  ],
  8: [
    [['display', 'flex'], ['flex-wrap', 'wrap'], ['gap', '8px']],
    [['display', 'flex'], ['flex-wrap', 'wrap'], ['gap', '16px'], ['flex-grow', '1', '.item'], ['flex-basis', '100px', '.item']],
    [['display', 'grid'], ['grid-template-columns', '100px 100px'], ['gap', '12px'], ['justify-content', 'center']],
  ],
};
// Third layout task is a second independent exercise; the id keeps its
// historical '-challenge' suffix so saved progress and links still resolve.
// HTML lessons run guided → modified → independent; ids html-10N-guided,
// html-10N-modified-v2 (new middle task) and html-10N-independent-v2 (kept).
// The html-gd variant track uses the same mode and id scheme.
// Start from the first working rule and introduce one visible defect.
const repairs = {
  1: ['Przywróć kontrast', 'Tekst kontenera zlewa się z tłem. Przywróć kolor rgb(20, 80, 120), zachowując jasne tło.', 'color', 'rgb(240, 248, 255)'],
  2: ['Wyjątek w kaskadzie', 'Ostatnia karta ma zostać fioletowa jak pozostałe. Znajdź regułę, która nadpisuje dziedziczony kolor.', 'color', 'red', '#featured'],
  3: ['Rozsuń wiersze', 'Przy czcionce 24 px odstęp między liniami ma wynosić półtorej wysokości pisma. Napraw ściśnięty tekst.', 'line-height', '12px'],
  4: ['Zachowaj szerokość', 'Obramowanie i wypełnienie powinny zmieścić się w zadanej szerokości. Zmień sposób liczenia rozmiaru.', 'box-sizing', 'content-box'],
  5: ['Przytnij pasek', 'Szeroki pasek wystaje poza zaokrąglony panel. Ukryj nadmiar w poziomie bez przesuwania panelu.', 'overflow-x', 'visible'],
  6: ['Skróć reakcję', 'Po najechaniu przezroczystość zmienia się zbyt wolno. Skróć czas do 200 ms, zachowując animowaną właściwość.', 'transition-duration', '4s'],
};
const modes = { css: ['guided','modified','independent'], html: ['guided', 'modified', 'independent'], 'html-gd': ['guided', 'modified', 'independent'], 'css-gd': ['guided', 'modified', 'independent'], default: ['guided', 'independent', 'independent'] };
const modeIds = { css: modes.css, html: ['guided', 'modified', 'independent'], 'html-gd': ['guided', 'modified', 'independent'], 'css-gd': ['guided', 'modified', 'independent'], default: ['guided', 'independent', 'challenge'] };
const ruleText = (plans) => plans.map(([property, value, selector = '.practice']) => `${selector} { ${property}: ${value}; }`).join('\n');
const styleTarget = (selector) => ({
  '.practice': 'W kontenerze z class="practice"',
  '.item': 'W każdym elemencie z class="item"',
  '.item:first-child': 'W pierwszym elemencie z class="item"',
  '.item:last-child': 'W ostatnim elemencie z class="item"',
  '.item:nth-child(2)': 'W drugim elemencie z class="item"',
  '#featured': 'W elemencie z id="featured"',
}[selector]);

const guidedGoals = {
  1: 'Zbuduj strukturę strony w `index.html`: nagłówek `h1` w `main` i trzy sekcje `section` z `h2` i `p`.',
  2: 'Ułóż szkielet dokumentu HTML5: `lang="pl"` na `html`, `title` i `meta charset` w `head`, `main` z `h1` w `body`.',
  3: 'Zbuduj poradnik tekstowy: `h1`+`h2`, `strong` i `em` w akapicie, `hr`, wzory w `sub`/`sup` i `br`.',
  4: 'Zbuduj trzy listy: `ul` z podlistą, `ol` kroków i `dl` definicji z `dt`/`dd`.',
  5: 'Zbuduj nawigację: `nav` z linkiem `a href="#kontakt"`, cel `id="kontakt"` i link zewnętrzny `target="_blank"`.',
  6: 'Dodaj media: `figure` z `img alt` i `figcaption`, `video controls` i `audio controls` ze `source`.',
  7: 'Zbuduj tabelę: `caption`, `thead` z `th scope="col"`, `tbody` z `th scope="row"`+`td` i `tfoot`.',
  8: 'Zbuduj formularz: `fieldset`+`legend`, pary `label`/`input` (email, select, textarea) i `button type="submit"`.',
  9: 'Ułóż stronę z landmarks: `header` z `nav` i linkiem `a[href="#main"]`, `main`, `article`+`time`, `aside`, `footer`.',
};
const skeletonNote = 'Szkielet dokumentu (`<!doctype html>`, `html`, `head`, `body`) zostaje — treść wpisuj w `index.html` między `<body>` a `</body>`.';
const guidedSteps = {
  1: ['W `<main>` dodaj `<h1>` z tytułem strony.', 'Dodaj `<section id="html">` z nagłówkiem `<h2>` i akapitem `<p>`.', 'Obok niej dodaj sekcje `#css` i `#js` z taką samą budową.'],
  2: ['Ustaw `lang="pl"` w znaczniku `<html>`.', 'W `<head>` dodaj `<title>` i `<meta charset="UTF-8">`.', 'W `<body>` umieść `<main>` z nagłówkiem `<h1>`.'],
  3: ['Dodaj `<h1>` poradnika i `<h2>` pierwszego kroku w `<section>`.', 'W `<p>` oznacz `<strong>` ważny fragment i `<em>` akcent.', 'Dodaj `<hr>`, `H<sub>2</sub>O`, `m<sup>2</sup>` i `<br>`.'],
  4: ['Dodaj `<ul>` z punktami `<li>` — jeden z podlistą `<ul>`.', 'Dodaj numerowaną `<ol>` z krokami `<li>`.', 'Utwórz `<dl>` z `<dt>` i `<dd>`.'],
  5: ['W `<nav>` zbuduj `<ul><li><a href="#kontakt">`.', 'Dodaj element `id="kontakt"`, do którego prowadzi link.', 'Dodaj link zewnętrzny z `target="_blank"` i `rel="noopener"`.'],
  6: ['W `<figure>` dodaj `<img>` z `alt`, `width`, `height` i `<figcaption>`.', 'Dodaj `<video controls>` z `<source>`.', 'Dodaj `<audio controls>` ze `<source>`.'],
  7: ['Dodaj `<table>` z tytułem w `<caption>`.', 'W `<thead>` dodaj nagłówki `<th scope="col">`.', 'W `<tbody>`/`<tfoot>` dodaj `<th scope="row">` i `<td>`.'],
  8: ['W `<form>` utwórz `<fieldset>` z `<legend>`.', 'Dodaj `label + input[type=email][required]` i `select` z `option`.', 'Dodaj `textarea[required]` i `button[type=submit]`.'],
  9: ['Zbuduj `header > nav` z linkiem `a[href="#main"]`.', 'Dodaj `main#main` z `h1`, `section` z `h2`, `article` z `h3` i `time[datetime]`.', 'Dodaj `aside` z `h2` i `footer` na końcu.'],
};

export function practicalTasks(definition, base) {
  const count = ['html', 'html-gd', 'css', 'css-gd', 'layout'].includes(definition.track) ? 3 : 2;
  const localOrder = lessonSequence(definition.track, definition.order);
  const trackModes = modes[definition.track] || modes.default;
  const trackIds = modeIds[definition.track] || modeIds.default;
  return Array.from({ length: count }, (_, variant) => {
    const id = `${definition.track}-${String(definition.order).padStart(2, '0')}-${trackIds[variant]}${variant && definition.track !== 'layout' ? '-v2' : ''}`;
    const task = { id, mode: trackModes[variant], title: definition.title, starter: { ...base }, checks: [] };
    const add = (type, label, fields = {}) => task.checks.push({ id: `${id}-${task.checks.length}`, type, label, ...fields });
    if (definition.track === 'html') {
      const modified = variant === 1 ? modifiedHtml[localOrder] : null;
      const independent = variant === 2 ? independentHtml[localOrder] : null;
      const variantData = independent || modified;
      const [example, selectors] = independent
        ? [independent.html, independent.requirements.map(([selector]) => selector)]
        : modified
          ? [modified.solution, modified.requirements.map(([selector]) => selector)]
          : htmlExamples[localOrder];
      if (variantData) task.title = variantData.title;
      task.prompt = variantData ? variantData.goal : guidedGoals[localOrder];
      if (variant === 0) {
        task.hint = htmlTaskHint;
        task.steps = localOrder === 2 ? guidedSteps[localOrder] : [skeletonNote, ...guidedSteps[localOrder]];
        task.starter.html = '<!-- Tutaj, wewnątrz body, zbuduj treść strony według kroków zadania. -->';
      } else {
        task.starter.html = modified ? modified.starter : '<!-- Tutaj, wewnątrz body, zbuduj treść strony według kroków zadania. -->';
      }
      task.solution = { ...base, html: example };
      task.solutionExplanation = 'W index.html wpisano docelową strukturę z kroków zadania — zaznaczone linie to dopisany kod.';
      selectors.forEach((selector, index) => add('elementExists', variantData ? variantData.requirements[index][1] : htmlInstructions[localOrder][index], { selector }));
      (modified?.textChecks || []).forEach(([selector, expected, label]) => add('textEquals', label, { selector, expected }));
      if (localOrder === 2 && variant !== 1) add('sourceIncludes', 'Na początku pliku index.html, przed <html>, umieść deklarację <!doctype html>.', { file: 'index.html', value: '<!doctype html>' });
    } else if (definition.track === 'html-gd') {
      // Small focused edits on an almost-complete, already themed game page.
      const gd = [htmlGdTasks[localOrder].guided, htmlGdTasks[localOrder].modified, htmlGdTasks[localOrder].independent][variant];
      if (gd.title) task.title = gd.title;
      task.prompt = gd.goal;
      if (variant === 0) {
        task.hint = htmlGdTaskHint;
        task.steps = gd.steps;
      }
      task.starter = { ...base, html: gd.starter, baseCss: '', themeCss: gameUiThemeCss };
      task.solution = { ...task.starter, html: gd.solution };
      task.solutionExplanation = 'W index.html wpisano docelowy fragment z kroków zadania — zaznaczone linie to dopisany kod.';
      gd.checks.forEach(([type, label, fields]) => add(type, label, fields));
    } else if (definition.track === 'css-gd') {
      // Flipped variant: the game UI markup is complete; the student writes
      // the stylesheet in styles.css until the page looks like a game menu.
      const gd = [cssGdTasks[localOrder].guided, cssGdTasks[localOrder].modified, cssGdTasks[localOrder].independent][variant];
      if (gd.title) task.title = gd.title;
      task.prompt = gd.goal;
      if (variant === 0) {
        task.hint = cssGdTaskHint;
        task.steps = gd.steps;
      }
      task.starter = cssGdProject(localOrder, gd, gd.cssStarter);
      task.solution = cssGdProject(localOrder, gd, gd.cssSolution);
      task.solutionExplanation = 'W styles.css dopisano reguły z kroków zadania — zaznaczone linie to nowe reguły.';
      gd.checks.forEach(([type, label, fields]) => add(type, label, fields));
    } else if (['css', 'layout'].includes(definition.track)) {
      let plan = definition.track === 'layout' ? layoutPlans[localOrder][variant] : stylePlans[localOrder];
      const independent = definition.track === 'css' && variant === 2 ? independentStyles[localOrder] : null;
      if (independent) { task.title = independent[0]; plan = independent[2]; }
      if (definition.track === 'layout') task.title = layoutScenarios[localOrder][variant];
      if (definition.track === 'css') {
        const targets = plan.map(([property, value, selector = '.practice']) => selector + ' — ' + property + ' ' + value);
        task.prompt = independent ? independent[1] : 'Odszukaj kontener .practice w HTML. W arkuszu nadaj mu styl i sprawdź, które zmiany obejmą również jego dzieci.';
        task.prompt += ' Oczekiwany wygląd: ' + targets.join(', ') + '.';
      }

      task.starter = { ...base, html: `<main><h1>${task.title}</h1><section class="practice"><div class="item">Pierwszy element</div><div class="item">Drugi element</div><div class="item" id="featured">Trzeci element</div></section></main>`, themeCss: '.practice { min-height: 180px; background: #e0edf5; }\n.item { padding: 12px; background: #fff; border: 1px solid #789; }' };
      task.solution = { ...task.starter, baseCss: base.baseCss + '\n' + ruleText(plan) };
      if (definition.track === 'css') task.solution = { ...task.starter, themeCss: task.starter.themeCss + '\n' + ruleText(plan) };
      if (localOrder === 6) task.solution.baseCss += '\n.practice:hover { opacity: .6; }\n@media (prefers-reduced-motion: reduce) { .practice { transition: none; } }';
      if (definition.track === 'layout') {
        const scene = layoutScene(localOrder,variant);
        task.prompt = scene.prompt;
        task.starter = {html:scene.html,baseCss:scene.baseCss,themeCss:scene.preset+'\n/* TODO: ułóż elementy */'};
        task.solution = {...task.starter,themeCss:scene.preset+'\n'+ruleText(plan)};
      }
      const [leadProperty, leadValue] = plan[0];
      task.solutionExplanation = definition.track === 'layout'
        ? `W styles.css dopisano poniższe reguły: najpierw ${leadProperty}: ${leadValue} włącza nowy układ kontenera, a kolejne właściwości sterują rozmieszczeniem elementów.`
        : 'W styles.css dopisano poniższe reguły — każda odpowiada jednemu krokowi zadania.';
      if (definition.track === 'css' && variant === 1) {
        const [title, goal, property, wrong, selector = '.practice'] = repairs[localOrder];
        task.title = title;
        task.prompt = goal;
        if (localOrder === 5) task.solution.themeCss += '\n.item { width: 120%; }';
        task.starter.themeCss = task.solution.themeCss + '\n' + ruleText([[property, wrong, selector]]);
        // A repair must preserve a new requirement, so the preceding file cannot pass.
        const marker = ['font-weight', '700', '.item:first-child'];
        const extra = localOrder === 2 ? ['text-decoration-line','underline','#featured'] : marker;
        const keep = localOrder === 2 ? 'Zachowaj podkreślenie ostatniej karty.' : 'Zachowaj pogrubienie pierwszej karty.';
        task.prompt += ' ' + keep;
        for (const project of [task.starter, task.solution]) project.themeCss += '\n' + ruleText([extra]);
        plan = [...plan, extra];
        if (selector === '#featured') plan.push(['color', 'rgb(128, 0, 128)', selector]);
      }
      if (definition.track === 'css') {
        add('elementExists', 'W index.html zachowaj kontener z class="practice" i trzy elementy z class="item" bezpośrednio w jego wnętrzu.', { selector: '.practice:has(> .item:nth-child(3))' });
        plan.forEach(([property, expected, selector = '.practice']) => add('computedStyle', `${styleTarget(selector)} ustaw właściwość ${property} na ${expected}. Regułę zapisz dla ${selector}.`, { selector, property, expected }));
      } else {
        const count = task.starter.html.match(/class="item"/g).length;
        add('elementExists', `Zachowaj kontener .practice i jego elementy .item (łącznie ${count}).`, { selector: `.practice > .item:nth-child(${count}):last-child` });
        for (const [property, expected, selector = '.practice'] of plan) {
          const targets = selector === '.item'
            ? Array.from({length:count}, (_,i)=>'.item:nth-child('+(i+1)+')') : [selector];
          for (const target of targets) add('computedStyle', `${styleTarget(selector)} sprawdź ${property}${targets.length>1?' ('+target+')':''}.`, { selector:target, property, expected });
        }
      }
      if (localOrder === 8) add('noHorizontalOverflow', 'Unikaj poziomego przewijania w podglądzie');
    } else {
      return null;
    }
    add('runtimeError', 'Kod uruchamia się bez błędów');
    if (variant === 0 && !task.hint) task.hint = 'Wykonuj po jednym kroku. Kliknij przycisk ▶ Play, przeczytaj wynik sprawdzenia i popraw brakujące elementy.';
    return createTask({ track: definition.track, ...task });
  });
}
