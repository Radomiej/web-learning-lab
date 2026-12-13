Layer: APIs & backend logic · touched: frontend, storage, error tracking · root cause in: iframe lifecycle, generated sources, shared drafts, task design

# Praca ucznia • Web 0656ed2, Java ba3bcf6, Database abe092c

Zgłoszenia „preview w css gd wgl nie dzialla”, „na Lini 73”, „na dwóch osobnych kartach”, „nie skakała z tematu na temat”. Uczeń w kursie i playgroundzie, ta sama osoba na telefonie i w dwóch oknach. Lokalny postęp bez nowej roli serwerowej. Przegląd Astra R1 REVISE (równoległy zapis, stare linki, rzeczywisty DOM, granice mapy, źródła diagnostyki), R2 ACCEPT po doprecyzowaniu poniższych reguł. Właściwe ćwiczenia 605 to for, suma, FizzBuzz (phpProfileExercises.js:1562), a nie starszy zestaw z phpTasks.js.

| Ekran / dane | Dotychczas | Wspólna reguła i różnica |
|---|---|---|
| Kurs, link, reset | App.jsx:22,145,179,187 | starterEntry otwiera CSS, dokumentem pozostaje HTML |
| Podgląd, Play, zapis | PreviewInspector.jsx:82, usePreviewRuntime.js:129,438 | nowa ramka dla generacji, ocena tylko po Play |
| Gra JS / playground | gameRuntime.js:196,326,536,962 | ten sam kod serializowany, tagi bez wymogu kolizji, droga po jawnych kaflach |
| Java Play, testy, tutor | teavmRunner.js:136, tutorInspection.js:12 | wspólne mapowanie na migawkę pliku ucznia |
| Dwa okna | useLocalStorage.js:13 | osobne trasy, blokada zapisu, ostatnia edycja tego samego pola wygrywa |

```mermaid
stateDiagram-v2
 [*] --> Kurs
 Kurs --> Zadanie: link lub dalsza nauka
 Zadanie --> Hipoteza
 Hipoteza --> Hipoteza: zmiana odpowiedzi
 Hipoteza --> Edytor
 Zadanie --> Edytor: powrót do szkicu
 Edytor --> Widok: zmiana CSS
 Widok --> Edytor
 Edytor --> Ocena: Play
 Ocena --> Edytor: błąd lub brak wyniku
 Ocena --> Zaliczone: wszystkie sprawdzenia
 Zaliczone --> Zadanie: transfer
 Kurs --> Playground
 Playground --> Widok: bez oceny
```
```mermaid
sequenceDiagram
 actor U as Uczeń
 participant E as Edytor
 participant S as Szkic
 participant R as Silnik
 U->>E: Otwórz zadanie
 E->>S: Odczyt po ID
 S-->>E: Szkic lub starter
 U->>E: Zmień kod
 E->>S: Zapis zmian
 E->>R: Uruchom migawkę
 alt bieżący wynik
 R-->>E: DOM lub diagnostyka źródła
 E-->>U: Wynik obok pracy
 else wcześniejsze zadanie
 R-->>E: Odrzuć spóźniony wynik
 end
```
```mermaid
classDiagram
 App --> LessonPilot
 LessonPilot --> PreviewInspector
 App --> usePreviewRuntime
 GameObject --> Projectile2D
 GameObject --> Pathfinder2D
 Pathfinder2D --> TileMap
 TeaVMRunner --> EditorDiagnostic
```
```mermaid
erDiagram
 LESSON ||--|{ TASK : zawiera
 TASK ||--o| DRAFT : zachowuje
 TASK ||--o{ RUN : uruchamia
 RUN ||--o{ DIAGNOSTIC : zwraca
 TASK ||--o| COMPLETION : zalicza
```
```mermaid
journey
 title Od hipotezy do samodzielności
 section Uczeń
  Przypomnij warunek: 4: Uczeń
  Przewidź wynik dla nowych danych: 3: Uczeń
  Zmień jedną rzecz i sprawdź: 5: Uczeń
  Wyjaśnij różnicę i spróbuj ponownie: 4: Uczeń
  Zastosuj zasadę w nowej sytuacji: 4: Uczeń
```
```mermaid
flowchart LR
 Kurs --> Edytor --> Szkic
 Edytor --> HTML --> iframe
 Edytor --> PHPwasm --> iframe
 Edytor --> GameJS --> iframe
 Edytor --> TeaVM --> Mapper --> Wynik
 iframe --> Wynik
```
Fakty — JS uruchamia się w srcdoc, Java rozwija importy w workerze. W Chromium po 4 sekundach srcdoc zawierał Kroniki, DOM nadal był pustym starterem HTML. W Java 10 → 73.
```mermaid
flowchart TD
 H[HTML hierarchia] --> L[Listy i linki] --> F[Formularz]
 H --> C[CSS cel reguły] --> K[Kaskada] --> B[Pudełko i pozycja] --> R[Ruch]
 F --> P[PHP dane i wynik] --> W[Warunek] --> I[Licznik i suma] --> A[Tablice i funkcje] --> V[Walidacja POST]
 V --> J[Profil i JSON] --> G[fetch i błędy] --> O[Obiekty i PDO] --> X[Portal]
```
Zakres po zmianach — 27 HTML, 30 HTML GD, 18 CSS, 18 CSS GD, 43 PHP. Sześć lekcji CSS pomijało krok modyfikacji. Stare ID zachowują szkice i odznaki, pełne zaliczenie wymaga też nowego ćwiczenia.

| Warstwa | Wpływ i przypadek | Próba |
|---|---|---|
| Frontend | montaż, szybka zmiana, powrót, mały ekran | prawdziwy DOM i styl po edycji |
| API | brak celu, remis, blokada, ten sam kafel, zmiana mapy | testy GameLab |
| Dane | dwa okna, usunięcie, blokada niedostępna | Java storage |
| Uprawnienia | lokalny uczeń | bez nowej sesji |
| Hosting | bez publikacji | lokalny Vite |
| Compute | koszt trasy | limit odwiedzonych pól |
| CI | kod osadzony | build i test z iframe |
| Izolacja | sandbox | tylko bieżąca ramka |
| Limity | seria strzał | odrzuć błędny rozmiar przed tworzeniem |
| Cache | fonty, stary URL | zimny start i alias |
| Skalowanie | dwie karty | nakładające się zapisy |
| Diagnostyka | ukryte pliki, niejednoznaczność | bez zgadywania linii |
| Dostępność | offline, ponowienie | szkic pozostaje, brak zaliczenia bez wyniku |

404/409 nie dotyczą lokalnego oceniania. Brak pliku lub awaria wykonania wraca do edycji. Niezależny quiz nie zapisuje zaliczenia.

## Lista prac i dowody

- [x] Porównać bieżące gałęzie z lokalnymi zmianami. Zmiany tylko w WebLab i JavaLab. Database bez zmian.
- [x] Uzupełnić środkowe zadania klasycznego CSS. Test practicalTasks zachowuje linki do dotychczasowych zadań samodzielnych. Test solutions sprawdza rozwiązania, odrzucenie startera i próbę wykorzystania poprzedniej odpowiedzi.
- [x] Spiąć 46 lekcji z wcześniejszą wiedzą. Test coursePractice sprawdza pytania i informacje zwrotne w pięciu ścieżkach. PHP 605 prowadzi od granicy pętli przez stan sumy do kolejności warunków. Projekt 615 pozostaje jedną całością.
- [x] Odtworzyć w Chromium pustą ramkę po przejściu z HTML do CSS GD. Po zmianie sprawdzić 18 tras, wpisać kolor tła w Monaco i odczytać wynik w DOM.
- [x] Dodać porównanie w CSS GD. Obie ramki używają tej samej sceny. Pokazują wyłącznie materiały lekcji. Zmiany ucznia widać w osobnym podglądzie edytora. Suwak przyjmuje klawiaturę, przeciąganie i przyciski. Zmiana zadania przywraca 50%. Test LessonPilot sprawdza też, czy ramki mają po jednym ekranie.
- [x] Sprawdzić 18 porównań na laptopie i telefonie 390 px. Powtórzyć test HUD po usunięciu wystającej dekoracji. Sprawdzić końcowy ruch w Chromium przy zwykłym i ograniczonym ruchu. Transformacja wyniosła −2 px, przejście po ograniczeniu 0 s.
- [x] Dodać wyszukiwanie celu, kierunek, serię promieniową i Pathfinder2D w JS. Testy gameRuntime oraz gameRuntimeBuild obejmują wersję osadzoną. Trasa uwzględnia jawne kafle i ich zmiany, omijanie ruchomych obiektów pozostaje poza zakresem.
- [x] Powtórzyć diagnostykę Java 10 → 73 i zapis dwóch kart. Po poprawce konsola wskazuje 10. Szczegóły w java-lab/docs/diagrams/java-game-workspace.md.

## Przebieg pojedynczego zadania CSS GD

```mermaid
flowchart TD
 A[Obejrzyj ekran gry] --> B[Porównaj przed i po]
 B --> C[Przewidź wynik na innym przykładzie]
 C --> D{Czy przewidywanie się sprawdziło?}
 D -->|Nie| E[Przeczytaj wyjaśnienie i zmień odpowiedź]
 E --> C
 D -->|Tak| F[Zapisz własną regułę w styles.css]
 B -->|Powrót do szkicu| F
 F --> G[Sprawdź efekt na żywo]
 G --> H{Play i testy}
 H -->|Błąd| F
 H -->|Zaliczone| I[Zastosuj zasadę w kolejnym zadaniu]
```

Quiz można ponowić i pominąć. Nie przyznaje zaliczenia. Pamiętaj, że wcześniejsze szkice zachowują własne pliki. Nowa scena jest częścią nowego startera. Przed resetem starego projektu zachowaj kopię.

## Następny pomiar

Po dwóch lekcjach dać uczniowi nowy ekran z innymi nazwami klas. Poprosić o przewidzenie skutku, uzasadnienie wyboru selektora oraz naprawę bez przykładu. Porównać odsetek samodzielnych napraw i rodzaj błędów z poprzednią grupą. Same przejścia testów technicznych nie mierzą nauki.
