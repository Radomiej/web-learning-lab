// One project across the track. Only the arrangement changes in the editor.
const goals = [
  ['Ustaw trzy linki w jednym poziomym rzędzie. Zostaw po obu stronach grupy tyle samo miejsca.',
   'Zmień pasek w pionowe menu. Wyśrodkuj linki w poziomie. Która oś jest teraz poprzeczna?',
   'Umieść pierwszy link po lewej, ostatni po prawej, a środkowy między nimi. Wyśrodkuj wszystkie w pionie.'],
  ['Gdy kategorie nie mieszczą się obok siebie, przenieś je do nowego wiersza. Zachowaj odstępy 16 px w obu kierunkach.',
   'Wiersze są zbyt blisko siebie, a kolumny za daleko. Ustaw 24 px między wierszami i 12 px między kolumnami. Zachowaj zawijanie.',
   'Rozłóż zawinięte wiersze na wysokości 300 px. Pierwszy ma dotykać góry, ostatni dołu. Co się stanie, jeśli zostanie tylko jeden wiersz?'],
  ['Każda karta zaczyna od 80 px. Podziel dodatkowe miejsce po równo między wszystkie trzy karty.',
   'Pierwsza karta ma dostać dwie części wolnego miejsca, pozostałe po jednej. Przy zwężaniu chroń pierwszą przed kurczeniem.',
   'Podziel rząd na trzy równe części mimo różnej długości napisów. Zacznij od bazy 0% i pozwól wszystkim rosnąć oraz kurczyć się w tym samym tempie.'],
  ['Przesuń tylko ostatni przycisk na dół. Dwa wcześniejsze zostają na górze.',
   'Pokaż ostatnią akcję jako pierwszą, ustawiając jej kolejność na −1. Nie zmieniaj HTML. Czy kolejność w kodzie też się zmieniła?',
   'Długi identyfikator rozpycha pasek. Pozwól każdemu elementowi zwęzić się do zera i ukryj nadmiar tekstu w poziomie.'],
  ['Dosuń przyciski do prawej, wyśrodkuj je w pionie i zostaw 8 px między nimi.',
   'Zmień pasek w zawijane kafelki z bazą 120 px. Odstęp ma wynosić 20 px.',
   'Zbuduj pionowy panel akcji. Między przyciskami pozostaw 12 px.'],
  ['Zbuduj dwie kolumny po 80 px z odstępem 12 px. Przewidź, gdzie trafi trzecie zdjęcie.',
   'Zmieść trzy zdjęcia w rzędzie. Każda kolumna ma 60 px, odstępy po 16 px.',
   'Zbuduj dwie kolumny po 100 px i dwa wiersze po 80 px. Sprawdź, który wymiar opisujesz jako pierwszy.'],
  ['Nazwij oba górne pola header, a dolne side i content. Przypisz pierwszy element do obszaru header.',
   'Rozciągnij pierwszy kafel przez dwie kolumny. Zacznij od linii 1. Na której linii kończy się druga kolumna?',
   'Rozciągnij ostatni kafel od pierwszej do trzeciej linii poziomej. Powinien zająć dwa wiersze.'],
  ['Zawiń filtry w kolejny wiersz, gdy zabraknie miejsca. Zachowaj odstęp 8 px. Sprawdź obie szerokości.',
   'Zbuduj zawijane karty z bazą 100 px i odstępem 16 px. Niech każda dostanie taką samą część wolnego miejsca w swoim wierszu.',
   'Wyśrodkuj całą siatkę. Dwie kolumny po 100 px rozdziel odstępem 12 px. Ile miejsca potrzebujesz łącznie?'],
];

const labels = [
  ['Start','Trasy','Mapa'], ['Góry','Jeziora','Wybrzeże','Miasto','Parki','Rzeki'],
  ['Las','Jezioro','Góry'], ['Mapa','Lista','Zapisz'], ['Filtr','Mapa','Zapisz'],
  ['Las','Port','Góry'], ['Trasy','Mapa','Lista'], ['Las','Morze','Góry','Park'],
];
const bridges = [
  'Znajdź rodzica .practice. To on układa swoje dzieci .item. W rzędzie oś główna biegnie w poziomie, w kolumnie w pionie.',
  'W jednym rzędzie kierujesz elementami. Po zawinięciu możesz też rozłożyć całe wiersze.',
  'Rodzic ustala kierunek. Teraz każde dziecko decyduje, ile miejsca potrzebuje na start i jak ma rosnąć.',
  'Wspólny układ zostaw na rodzicu. Odstępstwo przypisz tylko temu dziecku, które go potrzebuje.',
  'Połącz kierunek, wyrównanie i odstępy. Najpierw ustal, co ma się stać, gdy pasek będzie węższy.',
  'Flexbox układa elementy wzdłuż osi. Grid pozwala z góry wyznaczyć jednocześnie kolumny i wiersze.',
  'Dwie kolumny mają trzy linie graniczne. Licz linie od 1 i wybierz te, między którymi ma leżeć kafel.',
  'Zmień szerokość i porównaj dwa podejścia. Elastyczne karty mogą rosnąć, a stałe kolumny pozostawiają wolne miejsce.',
];
export const layoutBridge = order => bridges[order-301];

export function layoutScene(order, variant) {
  const names = order===4 && variant===2 ? ['Trasa_przez_dolinę_i_przełęcz_2026','Mapa','Zapisz'] : labels[order-1];
  const html = `<main><h1>Atlas tras</h1><section class="practice">
${names.map(name=>`  <div class="item">${name}</div>`).join('\n')}
</section></main>`;
  const baseCss = `* { box-sizing: border-box; }
body { margin: 0; background: #102b38; color: white; font: 600 13px system-ui; }
main { padding: 12px; max-width: 470px; margin: auto; }
h1 { margin: 0 0 10px; font-size: 17px; }
.practice { min-height: 144px; background: #1c4250; outline: 1px dashed #7ab9b6; border-radius: 9px; }
.item { display: grid; place-items: center; padding: 8px; min-height: 40px; background: #9de8d9; color: #093d47; border: 1px solid #163745; border-radius: 9px; }
.item:nth-child(3n+2) { background: #ffda95; }
.item:nth-child(3n) { background: #bfcbff; }
`;
  const preset = [
    ['', '.practice { display: flex; align-items: flex-start; }', ''],
    ['.item { width: 96px; }','.item { width: 96px; }\n.practice { display: flex; flex-wrap: wrap; row-gap: 12px; column-gap: 24px; }','.item { width: 96px; }'],
    ['', '.practice { display: flex; }\n.item { flex: 1 1 92px; }',''],
    ['.practice { align-items: flex-start; }','.practice { display: flex; }\n.item:last-child { order: 1; }','.item { white-space: nowrap; text-overflow: ellipsis; display: block; }'],
    ['', '.practice { display: flex; gap: 20px; }\n.item { flex-basis: 120px; }',''],
    ['', '.practice { display: grid; grid-template-columns: 80px 80px; gap: 12px; }',''],
    ['', '.practice { display: grid; grid-template-columns: 1fr 1fr; }','.practice { grid-template-columns: 1fr 1fr; }'],
    ['.item { width: 84px; }','.practice { display: flex; flex-wrap: wrap; gap: 16px; }\n.item { flex-basis: 100px; }',''],
  ][order-1][variant];
  return {html, baseCss, preset, prompt:goals[order-1][variant]+' Pracuj w styles.css.'};
}
