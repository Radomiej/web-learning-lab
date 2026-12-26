# Web Learning Lab

Lokalny kurs HTML, CSS, layoutów, JavaScriptu, Reacta, PHP i Game Dev JS z edytorem kodu oraz podglądem uruchamianym w sandboxowanym iframe.

## Start jednym kliknięciem

Uruchom `start-course.cmd` z katalogu `C:\Nauka\web-learning-lab`. Launcher doinstaluje zależności przy pierwszym uruchomieniu i wystartuje Vite na `http://localhost:5181/`.

SQL Learning Lab działa niezależnie na `http://localhost:5180/`.

## Start ręczny

Wymagany jest Node.js 18 lub nowszy.

```text
npm install
npm run dev -- --port 5181
```

Testy i build:

```text
npm test
npm run build
```

Kurs obejmuje 57 lekcji: 9 HTML, 14 CSS/layout, 8 JavaScript, 8 React, 8 PHP i 10 Game Dev JS. Numeracja rezerwuje osobny zakres dla każdego typu: `1XX` HTML, `2XX` CSS, `3XX` layout, `4XX` JavaScript, `5XX` React, `6XX` PHP i `7XX` Game Dev. Lekcje layoutowe zawierają dokładnie 24 zadania Flexbox/Grid/RWD. Postęp i kod ucznia są przechowywane lokalnie w przeglądarce. Reset jest dostępny w ustawieniach kursu.

## Game Dev JS — Canvas i GameLab

Lekcje 701–710 zawierają 20 zadań: rysowanie, pętla i czas, obiekty/Transform, własne komponenty, klawiatura, kontroler i granice, sprite’y, kolizje/triggery, stan/HUD i projekt gry. Zadania samodzielne nie pokazują rozwiązania. Każdy projekt zawiera pełny `index.html`, pojedynczy `styles.css` i `game.js`; komponenty JS możesz dodawać w osobnych plikach i importować.

Silnik jest wstrzykiwany jako `GameLab` do iframe. Scena rozszerza `GameLab.Game` i definiuje `onCreate()`, `onUpdate(delta)` oraz opcjonalnie `onDestroy()`. Udostępnione są `GameObject`, `Component`, `Transform`, `Input`, `Canvas`, `ShapeRenderer`, `Sprite`, `Collider2D`, `Trigger2D`, `CharacterController2D`. Pozycja to środek obiektu; obrót jest w radianach. Tekstury player/slime/gem/wall są generowane lokalnie. Kolizje są prostokątne (AABB), bez fizyki obrotu/grawitacji. To małe edukacyjne API inspirowane komponentami Unity, a nie zgodność z Unity.

Kliknij planszę, aby przechwycić klawiaturę. Pełny ekran zachowuje tę samą scenę; Escape go zamyka. Auto-podgląd i Ctrl+S przeładowują projekt. Konsola znajduje się pod edytorem i pokazuje logi oraz błędy.

Walidator `gameScenario` tworzy świeżą scenę i wykonuje deterministyczne kroki z klawiszami, czasem i rozmiarem planszy. Odczytuje stan obiektów oraz polecenia renderowania, zamiast szukać fragmentu kodu. Testy wykonują każde rozwiązanie i starter w sandboxie JSDOM, z adapterem Canvas 2D. Rzeczywisty obraz wymaga dodatkowego sprawdzenia w przeglądarce.

W lekcjach HTML/CSS/JavaScript/React dostępne są pliki projektu takie jak `index.html`, arkusze stylów i skrypty. Ścieżka PHP używa `index.php` oraz `styles.css`; kod wykonuje lokalny runtime PHP 8.4 w WebAssembly, a jego wynik HTML trafia do tego samego sandboxowanego iframe. Ćwiczenie formularza uruchamia kontrolowane żądanie POST w pamięci. Sprawdzanie korzysta z deklaratywnych warunków DOM, CSS, interakcji, Reacta i odpowiedzi PHP. Runtime Reacta, kompilator JSX i PHP.wasm są dołączone lokalnie.
# Pomoc AI w Playground

Na Vercelu funkcje `api/ai/config.js` i `api/ai/chat.js` obsługują AI bez lokalnego serwera Node. Ustaw `OPENAI_API_KEY` jako server-side Environment Variable projektu Web Learning Lab. `TUTOR_ENABLED=false` wyłącza przycisk tutora i blokuje wywołania dostawcy; `true` włącza funkcję. Flaga działa niezależnie od tego, czy klucz jest ustawiony. Zmienne z projektu databases nie są automatycznie współdzielone. Po zmianie zmiennych wykonaj redeploy.

Skopiuj `.env.example` do `.env.local` i wpisz klucz w `OPENAI_API_KEY`. Tutor korzysta wyłącznie z OpenAI Responses API i modelu GPT-6 Luna (`gpt-6-luna`); uczeń nie wybiera modelu. Starsza zmienna `TUTOR_PROVIDER` jest ignorowana, żeby poprzednia konfiguracja OpenRouter nie zmieniła dostawcy. Nie używaj prefiksu `VITE_` dla klucza. `.env.local` jest ignorowany przez Git.

`npm run dev` uruchamia frontend na 5181 i lokalny backend na 5183. `npm run dev:frontend` uruchamia sam kurs bez AI. Po zmianie `.env.local` restartuj backend. Klucza nie wpisuje się w aplikacji ani nie dołącza do projektu gry.

Tutor używa OpenAI Responses API na standardowym endpointcie `api.openai.com` i `store:false`; aplikacja nie zapisuje rozmów ani nie wysyła pytań do analityki. Standardowe logi abuse-monitoring OpenAI mogą być przechowywane do 30 dni; `store:false` wyłącza zapis stanu odpowiedzi, ale samo nie włącza Zero Data Retention (ZDR). EU data residency jest dostępna dla GPT-6 Luna po skonfigurowaniu regionu w projekcie OpenAI; regionalne przetwarzanie ma 10% dopłatę względem globalnej stawki. Wiadomości i snapshot projektu trafiają do dostawcy. „Edytuj kod” pozwala tutorowi przygotować propozycje plików, ale każdą zmianę uczeń zatwierdza osobno. Import/reset projektu usuwa rozmowę i oczekujące propozycje. Eksport JSON nie zawiera historii chatu.


## Analityka Umami

### Witryna: Web Learning Lab

Dashboard: https://mws03-52051.wykr.es/websites/9785c7d6-9c5f-4441-8696-47c8d3382ff0
Website ID: `9785c7d6-9c5f-4441-8696-47c8d3382ff0`. Public configuration lives in `src/services/labAnalytics.js`.
Only the exact production hostname is tracked; localhost and preview deployments are excluded.
Set `VITE_ANALYTICS_ENABLED=false` to disable tracking. Browser Do Not Track is respected.

## Events
- `lesson_open`, `task_open`: stable curriculum IDs, topic and current task.
- `topic_change`: topic selection.
- `task_run_started`, `task_run_result`: execution and coarse outcome.
- `technical_error`: uncaught error / unhandled rejection class only, capped at 10 per page.
- `resource_download`: PDF, archive or project export category; no file contents or user filenames.
- `lesson_search`: search usage and length bucket if a search field exists; no search text.
- `task_check_started`, `task_reset`, `solution_open`: check, reset and solution view. Results include check count and error count.

## Privacy and rollout
No student code, SQL, prompts, query results, connection details, names, installation IDs, raw errors or stacks are sent to Umami. No session recordings. Analytics failure never blocks learning.
Java's existing optional teacher session telemetry is a separate feature, unchanged by this integration; its snapshots are not forwarded to Umami.
No extra npm dependencies or private API keys. Deploy this local change to activate collection. Website creation is complete, but production reception has not been verified before deployment.
No tests were added or run for this change. Visual behavior is unchanged; no visual QA was run.


### Client version and event review (2026-10-19)

All custom events include `client_version` (`package.json` version + deployment commit). `client_loaded` is sent once per page load, alongside the tracker's single automatic pageview. Existing production domain, website ID, `VITE_ANALYTICS_ENABLED=false`, and Do Not Track remain in effect. Java also respects `analytics.enabled` before loading the tracker.

Lesson/task context includes stable IDs and lesson number. Web reports one result per actual preview/check run, rather than a new result for each subsequent iframe signal. SQL run events use `execution_ok`; `task_check_result.passed` records curriculum validation, not merely valid SQL. Java `task_focus_session.duration_seconds` is total visible task time, including full minutes; it overlaps the separate minute events and must not be summed with them.

Only controlled metadata is forwarded: no code, SQL, output, student names, installation IDs, credentials or raw error text. Versioned lesson/task hash links can be copied with the lesson button; saved drafts stay local. Pageview URLs exclude query and hash. Automated checks cover version propagation, metadata filtering, deduplication, production-domain/DNT guards, task navigation and offline telemetry.


### Window focus telemetry
Teacher session snapshots include optional `focused` status. Window focus/blur and document visibility changes send a heartbeat immediately; older clients remain compatible. Presence is independent of the 45-second connection timeout. Focus is sent only to the existing teacher backend, not Umami.


### Kursy i oddawanie prac (2026-10-20)

Moduł Nauka → Quiz → Zadanie obejmuje 45 lekcji JS/HTML/CSS/PHP/React i 208 kroków. Podgląd uruchamia się na żądanie lub przez Play. Generator pod wyborem lekcji przejmuje zagadnienie i poziom bieżącego zadania, używa suwaka oraz zwiniętych szczegółów. Profil pod tytułem pokazuje ID, opcjonalną nazwę, ikonę edycji i kropkę połączenia.

JavaScript: 401 zmienne, 402 obiekty, 403 funkcje, 404 DOM, 405 referencje funkcji, 406 porównania, 407 warunki, 408 tablice, 409 formularze, 410 stan, 411 obsługa błędów, 412 JSON/zapis, 413 fetch, 414 planer. React ma 45 kroków i wyjaśnia JSX, props, stan, kolejkę, tablice, efekty, zależności i StrictMode. Łącznie jest 99 ilustracji, w tym 31 nowych kolorowych infografik.

Generator v2 ma po trzy przepisy dla każdego poziomu każdej lekcji JS (126 kombinacji) oraz ćwiczenia projektowe dla pozostałych 31 tematów. Domyślny seed indywidualizuje dane i rodzaj operacji; własny seed odtwarza zestaw. Starsze deskryptory v1 są nadal odczytywane. Serwerowe rozwiązania pozostają poza publicznym payloadem API.

Quiz oddaje niezmienną kopię answer.json przez IndexedDB i /api/submissions. Serwer odtwarza klucz z deskryptora. Potwierdzenie serwerowej kolejki pokazuje tylko ✓ Wysłano; odzyskiwanie kopii i ponawianie są dostępne przy problemie. Ocenę nadal potwierdza nauczyciel. Katalog oraz walidator wersji 1/2 w lokalnym lab-admin są zsynchronizowane.

Umami: quiz_submitted (lesson_id, lesson_number, total, passed, kind=quiz, action=queued), assignment_generated (lesson_id, total, kind=coding), assignment_submitted (lesson_id, kind=coding, action=queued). Zachowano domenę, Website ID, flagi i DNT. Odpowiedzi i kod trafiają do istniejącego systemu prac nauczyciela, nie do Umami. Odbioru nowych zdarzeń w panelu produkcyjnym nie potwierdzano.

Szczegółowy wykaz i ograniczenia: [docs/course-teaching-update.md](docs/course-teaching-update.md). Prompty: [docs/lesson-infographic-prompts.json](docs/lesson-infographic-prompts.json).

## Kolejka oddań i limit quizów
Oddania trafiają do osobnej trwałej kolejki lab.submissions.v1 (365 dni, 500 MiB, reject-publish). Archiwum quizów lab-admin ma osobny limit 500 MiB; pełny magazyn nie usuwa starych prac. Szczegóły, test rzeczywistej wysyłki i pokrycie wszystkich 77 lekcji: [raport](docs/submissions-and-course-coverage.md). Testy silnika oddań: npm run test:assignments.

### Podgląd ORBIT

Lokalnie uruchom serwer z `Radomiej/nekko-launcher` przez `npm run rooms:preview`, a Web Lab przez `VITE_ORBIT_PREVIEW=1 npx vite --host 127.0.0.1 --port 5173 --strictPort`. W ramce ćwiczenia wywołaj `Orbit.play({mode:'school',maxPlayers:4})`. Przykłady komunikacji z Java Lab i konsolą zawiera `docs/one-platform.md` w repozytorium launchera. Podgląd nie korzysta z kont produkcyjnych.
