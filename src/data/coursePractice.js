// Short counterexamples use different values than the assessed project.
const html = [
  ['Treść strony', 'Zacznij od tytułu i podziel treść na części. Każda część potrzebuje własnej nazwy.', '<main><h1>Atlas</h1><section><h2>Góry</h2></section></main>', 'Co opisuje tylko jedną część atlasu?', 'Góry', 'Atlas', 'h1 nazywa całą stronę, h2 nazywa sekcję.'],
  ['Dokument', 'Masz już treść. Teraz rozdziel to, co trafi do karty przeglądarki, od tekstu strony.', '<title>Mapa</title><body><h1>Trasy</h1></body>', 'Co zobaczysz na karcie przeglądarki?', 'Mapa', 'Trasy', 'Tytuł karty pochodzi z title.'],
  ['Znaczenie tekstu', 'W gotowym dokumencie zaznacz, która informacja jest najważniejsza.', '<p>Most jest <strong>zamknięty</strong>.</p>', 'Co ma szczególną wagę?', 'zamknięty', 'Cały akapit', 'Znaczenie dotyczy treści między początkiem i końcem strong.'],
  ['Kolejność', 'Z akapitów przejdź do grup informacji. Zdecyduj, czy można zmienić ich kolejność.', '<ol><li>Włącz</li><li>Zaloguj się</li></ol>', 'Co się zmieni po zamianie elementów miejscami?', 'Numer kroku', 'Rodzaj listy', 'Numer wynika z pozycji w ol.'],
  ['Cel linku', 'Z listy zbuduj nawigację. Każdy odnośnik powinien prowadzić do istniejącego celu.', '<a href="#plan">Jutro</a><h2 id="plan">Trasa</h2>', 'Co musi się zgadzać z fragmentem po #?', 'id', 'Tekst linku', 'Przeglądarka szuka celu po identyfikatorze.'],
  ['Zasób i opis', 'Adres może też wskazywać plik. Przewidź, co zostanie, gdy go zabraknie.', '<img src="most.jpg" alt="Most nad rzeką">', 'Co przekazuje treść obrazu bez grafiki?', 'alt', 'src', 'src wskazuje plik, alt niesie jego opis.'],
  ['Dane', 'Lista wystarcza do wyliczenia. Do porównania cech potrzebujesz wierszy i nagłówków.', '<table><tr><th>Trasa</th><th>Czas</th></tr></table>', 'Ile kolumn ma ten wiersz?', '2', '1', 'Jeden tr zawiera dwie komórki th.'],
  ['Formularz', 'Dane z tabeli da się zebrać od użytkownika. Powiąż każde pole z etykietą.', '<label for="city">Miasto</label><input id="city" name="town">', 'Co łączy pole z etykietą?', 'city', 'town', 'for wskazuje id. Nazwa name służy do wysyłania.'],
  ['Struktura strony', 'Złóż linki, treści i formularze w obszary o czytelnej funkcji.', '<nav><a href="#opis">Opis</a></nav><main id="opis">Mapa</main>', 'Gdzie szukać głównej treści?', 'main', 'nav', 'Nawigacja prowadzi do treści głównej.'],
  ['Sloty', 'Zastosuj strukturę strony w kilku miejscach interfejsu.', '<main><section><h2>Broń</h2></section></main>', 'Który element obejmuje cały panel z nagłówkiem?', 'section', 'h2', 'Nagłówek nadaje nazwę sekcji.'],
];
const css = [
  ['Zasięg koloru', 'Znasz już strukturę HTML. Sprawdź, co dziecko odziedziczy po rodzicu.', '.box { color: navy; background: gold; }', 'Jaki kolor będzie miał tekst w akapicie bez własnej reguły?', 'Granatowy', 'Złoty', 'color przechodzi na potomków. background maluje powierzchnię rodzica.'],
  ['Od klasy do reguły', 'Znajdź w HTML atrybut class. Każde słowo w nim to osobna klasa. W CSS przed jej nazwą wpisz kropkę.', '.box { color: teal; }', 'Który element wybierze .box?', '<p class="box active">', '<p id="box">', 'Pierwszy akapit ma dwie klasy, box i active. Drugi ma identyfikator box, więc pasuje do #box.'],
  ['Skala pisma', 'Po wybraniu elementu dopasuj rytm tekstu do rozmiaru liter.', '.box { font-size: 20px; line-height: 1.4; }', 'Ile miejsca zajmie jedna linia?', '28 px', '20 px', 'Mnożnik 1,4 działa na rozmiar pisma.'],
  ['Rozmiar karty', 'Do miejsca na tekst dolicz wypełnienie po obu stronach.', '.box { box-sizing: content-box; width: 100px; padding: 8px; }', 'Ile wynosi szerokość bez marginesów i obramowania?', '116 px', '108 px', 'Do 100 px dochodzi po 8 px z lewej i prawej.'],
  ['Układ odniesienia', 'Skoro znasz granice karty, przypnij znacznik do jej rogu.', '.box { position: relative; } .box span { position: absolute; right: 0; }', 'Do czego przylega span wewnątrz karty?', 'Do prawej krawędzi karty', 'Do brzegu okna', 'Pozycjonowany rodzic wyznacza obszar odniesienia.'],
  ['Zmiana stanu', 'Po ustawieniu elementu określ, która jego zmiana ma przebiegać płynnie.', '.box { transition: opacity .4s; } .box:hover { opacity: .5; color: red; }', 'Co zmieni się od razu?', 'Kolor', 'Przezroczystość', 'Przejście obejmuje wyłącznie opacity.'],
];
const templates = [
  ['Dane w tekście', 'Wstaw do gotowej strony wartość zmiennej z poprzedniej lekcji.', '$city = "Opole";\n?> <p><?= $city ?></p>', 'Co zobaczysz w akapicie?', 'Opole', '$city', 'Skrót echo wypisuje wartość.'],
  ['Tekst czy znacznik', 'Zmienna może zawierać nawiasy ostre. Funkcja e w tym projekcie koduje je dla HTML.', '$x = "<i>Las</i>";\n?> <p><?= e($x) ?></p>', 'Co zobaczy czytelnik?', '<i>Las</i>', 'Las kursywą', 'Po zakodowaniu przeglądarka wyświetla nawiasy jako tekst.'],
  ['Dane w atrybucie', 'Ten sam sposób kodowania chroni cudzysłów w wartości atrybutu. Użyj znanego adresu.', '<a href="<?= e($adres) ?>">Mapa</a>', 'Co zmieni się po zmianie adresu?', 'Cel linku', 'Napis Mapa', 'PHP wypisuje wartość wewnątrz href.'],
];
function practice(row, index, visual) {
  const [title, text, code, question, right, wrong, answer] = row;
  const options = [{label:right, correct:true, why:answer}, {label:wrong, correct:false, why:answer}];
  if (index % 2) options.reverse();
  return {title, text, code, visual, question, prediction:{context:text, code, quizQuestion:question, options},
    trial:'Zmień jeden parametr w edytorze. Przed uruchomieniem powiedz, który fragment wyniku powinien się zmienić.', answer};
}
export function coursePractice(id, existing) {
  const match = /^(html|css)(-gd)?-(\d+)-(guided|modified|independent)/.exec(id);
  if (match) {
    const [,track,gd,number,mode] = match;
    const index = Number(number) - (gd ? (track === 'css' ? 1001 : 901) : (track === 'css' ? 201 : 101));
    const followup = track === 'css' && !gd && mode !== 'guided';
    const row = followup ? cssFollowups[index]?.[mode === 'modified' ? 0 : 1] : (track === 'css' ? css : html)[index];
    if (!row) return existing;
    const lesson = practice(row,index + Number(mode === 'modified'),{kind:'html',code:'<div class="box active" id="note">Przykład <span>★</span></div>',themeCss:row[2]});
    if (!existing) return track === 'css' ? lesson : existing;
    if (track === 'css' && gd && mode !== 'guided') {
      const row = gdFollowups[index][mode === 'modified' ? 0 : 1];
      return {...existing, warmup:practice(row, index + Number(mode === 'modified'))};
    }
    if (mode === 'guided') return {...existing, warmup:lesson};
  }
  const loop = ['php-04-guided','php-04-modified','php-04-independent'].indexOf(id);
  if (loop >= 0) return {...existing, warmup:practice(loops[loop],loop)};
  const template = templates[Number(id.match(/^php-603-exercise-(\d)$/)?.[1]) - 1];
  return template ? practice(template,templates.indexOf(template)) : existing;
}

// Second and third attempts change the input or the question.
const cssFollowups = [
  [
    ['Kontrast', 'Porównaj kolor liter z tłem.', '.box { color: white; background: white; }', 'Dlaczego tekst zniknął?', 'Ma kolor tła', 'Element usunięto', 'Tekst nadal zajmuje miejsce. Zmień tylko jeden kolor.'],
    ['Pojedynczy komunikat', 'Wybierz tylko jeden element w grupie.', '.box span { color: red; }', 'Czy czerwony będzie także tekst obok span?', 'Nie', 'Tak', 'Reguła wybiera span, a nie cały kontener.'],
  ],
  [
    ['Która reguła wygra?', 'Najpierw sprawdź, które reguły pasują. Jeśli obie ustawiają kolor, porównaj ich specyficzność.', '#note { color: teal; } .box { color: red; }', 'Jaki kolor ma element z id="note" i class="box"?', 'Turkusowy', 'Czerwony', 'Obie reguły pasują. W tym arkuszu identyfikator ma większą specyficzność niż klasa. Przy remisie wygrałaby późniejsza reguła.'],
    ['Dwie klasy', 'Element ma klasy box i active.', '.box.active { color: green; } .box { color: red; }', 'Co zobaczysz?', 'Zielony tekst', 'Czerwony tekst', 'Dwie klasy przeważają nad jedną.'],
  ],
  [
    ['Wysokość wiersza', 'Podwój sam rozmiar pisma.', '.box { font-size: 16px; line-height: 24px; }', 'Ile wyniesie wysokość wiersza po zmianie pisma na 32 px?', '24 px', '48 px', 'Stała liczba pikseli nie rośnie z czcionką.'],
    ['Odstępy', 'Zwróć uwagę na kierunek odstępu.', '.box { letter-spacing: 3px; }', 'Co się rozsunie?', 'Litery', 'Wiersze', 'Odstęp między wierszami kontroluje line-height.'],
  ],
  [
    ['Granice pola', 'Wypełnienie znajduje się wewnątrz ustalonego rozmiaru.', '.box { box-sizing: border-box; width: 90px; padding: 5px; }', 'Ile zostaje na treść bez ramki?', '80 px', '90 px', 'Odejmij obie strony wypełnienia.'],
    ['Przerwa', 'Porównaj przestrzeń wewnątrz i na zewnątrz.', '.box { margin: 12px; padding: 4px; background: gold; }', 'Która przestrzeń jest złota?', '4 px', '12 px', 'Tło maluje padding, a margines pozostaje poza pudełkiem.'],
  ],
  [
    ['Kadrowanie', 'Dziecko jest szersze od rodzica.', '.box { overflow: hidden; } .box span { display: block; width: 130%; }', 'Czy szerokość dziecka spadnie do 100%?', 'Nie', 'Tak', 'Nadmiar jest przycięty, szerokość pozostaje bez zmian.'],
    ['Znaczek', 'Sprawdź wpływ na sąsiadów.', '.box span { position: absolute; top: 0; }', 'Czy znaczek rezerwuje miejsce w zwykłym przepływie?', 'Nie', 'Tak', 'Pozycjonowanie absolutne wyjmuje element z przepływu.'],
  ],
  [
    ['Jednostki czasu', 'Porównaj dwie jednostki.', '.box { transition: color .6s; }', 'Ile milisekund trwa zmiana?', '600', '60', 'Sekunda to 1000 ms.'],
    ['Ruch', 'Rozdziel oczekiwanie od ruchu.', '.box { transition: transform .2s ease .1s; }', 'Kiedy zakończy się zmiana po najechaniu?', 'Po 300 ms', 'Po 200 ms', 'Opóźnienie 100 ms poprzedza 200 ms ruchu.'],
  ],
];

const phpBridges = [
  'Zacznij od gotowego HTML. Którą część strony powinien wygenerować serwer?',
  'Wcześniej echo wypisywało stały tekst. Zastąp dane zmiennymi i sprawdź, co zmieni się po zmianie jednej wartości.',
  'Wiesz, gdzie przechować dane. Teraz wybierz miejsce w HTML, do którego powinny trafić.',
  'Szablon potrafi już wyświetlić wartość. Co ma zobaczyć użytkownik po obu stronach progu?',
  'Warunek z poprzedniej lekcji sprawdzałeś raz. W pętli sprawdzasz go przed każdym obrotem.',
  'Licznik przechodził po kolejnych liczbach. Teraz przejdź po elementach tablicy. Co się stanie dla pustej listy?',
  'Zamknij obliczenie w funkcji. Sprawdź dwa różne argumenty bez kopiowania ciała funkcji.',
  'Dane dla funkcji poda użytkownik. Sprawdź pierwszy widok, pusty formularz i poprawną odpowiedź.',
  'Połącz formularz z szablonem profilu. Zdecyduj, które pola sprawdzić przed wyświetleniem karty.',
  'Karta powstaje na serwerze. Wskaż wartość, której po kliknięciu potrzebuje JavaScript w przeglądarce.',
  'Zamiast pojedynczego atrybutu przekaż zestaw danych. Sprawdź, czy przeglądarka widzi listę czy tekst.',
  'Znasz już JSON. Teraz odpowiedź dotrze po wyświetleniu strony. Rozróżnij oczekiwanie, pustą listę i błąd.',
  'Dane profilu i książek były oddzielone od funkcji. Połącz stan z metodami i porównaj dwa obiekty.',
  'Lista książek ma teraz pochodzić z bazy. Przewidź, które rekordy spełnią ten sam filtr roku co w PHP.',
  'Połącz formularz, walidację, zapytanie i szablon. Prześledź jedno żądanie od kliknięcia do wyniku.',
];
export function lessonBridge(lesson) {
  if (lesson.track === 'php') return phpBridges[lesson.order - 601];
  if (['html','html-gd','css','css-gd'].includes(lesson.track)) {
    const rows = lesson.track.startsWith('html') ? html : css;
    return rows[(lesson.order % 100) - 1]?.[1];
  }
}

const loops = [
  ['Granica pętli','Śledź licznik i sprawdź, gdzie zaczyna się lista.', '<ul>\n  <?php for ($i = 2; $i < 5; $i++): ?>\n    <li><?= $i ?></li>\n  <?php endfor; ?>\n</ul>', 'Co zobaczysz w przeglądarce?', 'Jedną listę z liczbami 2, 3, 4', 'Trzy listy po jednej liczbie', 'Tylko li znajduje się w pętli. Dla 5 warunek jest już fałszywy.'],
  ['Pamięć pętli','Prześledź dwie zmienne osobno.', '$s = 1;\nfor ($i = 2; $i <= 4; $i++) { $s += $i; }', 'Ile wynosi $s po drugim obrocie?', '6', '10', 'Licznik przyjął 2 i 3. Suma przeszła z 1 na 3, potem na 6. Wartość 10 pojawi się dopiero po trzecim obrocie.'],
  ['Pierwsze dopasowanie','Sprawdź, czy kolejność ma znaczenie.', '$i = 12;\nif ($i % 3 === 0) echo "A";\nelseif ($i % 6 === 0) echo "B";', 'Co wypisze PHP, jeśli oba warunki są prawdziwe?', 'A', 'AB', 'Po pierwszym trafieniu PHP pomija elseif. Zamień warunki miejscami i przewidź wynik.'],
];

// A different example for each repair, so the quiz never prints the target rule.
const gdFollowups = [
  [
    ['Kolor tytułu', '', 'main { color: silver; }\nh1 { color: coral; }', 'Jaki kolor będzie miał nagłówek w main?', 'Koralowy', 'Srebrny', 'Własny kolor nagłówka zastępuje dziedziczony.'],
    ['Nawigacja', '', '.map a { padding: 6px; }\n<a>Start</a>\n<nav class="map"><a>Las</a></nav>', 'Który link dostanie więcej miejsca?', 'Las', 'Oba', 'Spacja w selektorze ogranicza wybór do potomków .map.'],
  ],
  [
    ['Wyjątek', '', '#potion { color: lime; }\n.loot { color: tan; }', 'Przedmiot ma id potion i klasę loot. Jaki będzie kolor?', 'Limonkowy', 'Piaskowy', 'Identyfikator ma większą specyficzność niż klasa, choć klasę zapisano później.'],
    ['Opis', '', '<li title="">Klucz</li>\n<li>Mapa</li>', 'Który element pasuje do li[title]?', 'Klucz', 'Żaden', 'Liczy się obecność atrybutu, nawet bez treści.'],
  ],
  [
    ['Wyróżnienie', '', 'p { text-transform: uppercase; }\n<p>Las</p>', 'Co zobaczysz w kodzie HTML po zastosowaniu stylu?', 'Las', 'LAS', 'CSS zmienia wygląd liter. Tekst w HTML zostaje bez zmian.'],
    ['Paleta', '', ':root { --ink: blue; }\np { color: var(--ink); }\nh3 { color: blue; }', 'Który tekst zmieni kolor po zmianie --ink?', 'Tylko akapit', 'Oba', 'Nagłówek ma stałą wartość, a akapit odwołuje się do zmiennej.'],
  ],
  [
    ['Rama', '', '.slot { box-sizing: border-box; width: 90px;\n  padding: 5px; border: 2px solid; }', 'Ile miejsca zostaje na treść?', '76 px', '90 px', 'Po obu stronach odejmij po 5 px wypełnienia i 2 px ramy.'],
    ['Odstęp', '', '.slot { margin: 8px; padding: 3px; }', 'Co zwiększysz, żeby odsunąć ramkę od sąsiada?', 'margin', 'padding', 'Margines leży za ramką. Padding zmienia miejsce w środku.'],
  ],
  [
    ['Kotwica', '', '.map { position: relative; }\n.map i { position: absolute; right: 0; }', 'Do prawej krawędzi czego przylgnie ikona będąca dzieckiem mapy?', 'Mapy', 'Okna', 'Pozycjonowany rodzic wyznacza obszar odniesienia.'],
    ['Miejsce', '', '.log { opacity: 0; }', 'Czy kolejny panel zajmie miejsce dziennika?', 'Nie', 'Tak', 'Przezroczysty element nadal zajmuje miejsce. Sprawdź, co robi display.'],
  ],
  [
    ['Puls', '', '@keyframes blink { 50% { opacity: 0; } }\n.dot { animation: blink 2s infinite; }', 'Kiedy kropka zniknie po raz pierwszy?', 'Po sekundzie', 'Po dwóch', 'Połowa cyklu o długości dwóch sekund przypada po sekundzie.'],
    ['Dostępność', '', '@media (prefers-reduced-motion: reduce) {\n  .dot { animation: none; }\n}', 'Kiedy kropka przestanie pulsować?', 'Po ograniczeniu ruchu w systemie', 'Po zwężeniu okna', 'Zapytanie sprawdza preferencję użytkownika. Szerokość okna nie ma znaczenia.'],
  ],
];
