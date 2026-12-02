# Tutor i poradniki gier — plan wdrożenia

**Cel:** Tutor odnosi się do prawdziwych linii bieżącego kodu i czyta dokumentację SDK; uczeń znajduje krótkie poradniki tworzenia gier w obu labach.

**Architektura:** Zachowujemy React, istniejące modale dokumentacji oraz backendy Node. Java i JS mają wspólne API w shared/lab-game-v2, ale przykłady zachowują składnię języka. Zmiany lokalne, bez push/deploy.

## Kontekst rozmów
- „Sprawdź animacje GameLabów”: poprzednio dodano pętlę wyszukiwania dokumentacji i animacje; ostatnie poprawki tutora fe6c4f4 / 8b74b94.
- „Ujednolić API i lekcje Java”: wspólny kontrakt SDK i zgodność przykładów Java/JS; celem są gry survival.
- Zastane modyfikacje robocze pozostają poza zakresem.

## Zadania
- [x] Odnaleźć repozytoria, SDK i odczytać powiązane rozmowy.
- [x] Odtworzyć regresję: JSON bez widocznych numerów oraz brak trafień dla nazw kwalifikowanych API.
- [x] Tutor: numerować fizyczne linie (puste i CRLF), zachować snapshot do edycji oraz zakaz kopiowania prefiksów. Testy server/tutor.test.js obu repo.
- [x] Dokumentacja: indeksować metody i dokumenty API/INPUT/AUDIO; dzielić nazwy camelCase i kwalifikowane; nie ucinać przykładów. Dołączyć poradniki gatunków do indeksu i paczki Vercel.
- [x] Dodać zakładkę „Jak tworzyć gry” w EngineGuide / GameApiGuide. Cztery ścieżki: platformówka, action RPG, survival i point and click. Każdy krok: rola API, miejsce kodu, fragment i efekt.
- [x] Audyt sprite/animacji: docs/game-assets-audit.md opisuje stan katalogu i kolejność rozbudowy. Przykłady SpriteAnimator korzystają z obecnych FIREBALL/EXPLOSION.
- [ ] Kolejny etap graficzny: wygenerować nowe klatki bohatera i slime, znormalizować kotwice, dodać katalog klipów Java/JS oraz sprawdzić w rendererze.
- [ ] Weryfikacja: testy jednowątkowo, kolejno oba laby; build kolejno; sprawdzenie renderu dokumentacji na laptopie/mobile i wpis CH.

## Przypadki wymagające sprawdzenia
- Puste linie, CRLF i ostatnia pusta linia mają numer zgodny z edytorem.
- Nowe propozycje korzystają z aktualnego snapshotu, stare propozycje nie nadpisują zmienionych plików.
- Pytania z nazwami Camera2D.follow i controller.jump znajdują realne API.
- Poradniki rozróżniają komponent silnika i klasę pisaną przez ucznia.
- Długie fragmenty dokumentacji zachowują kompletny kod; wyniki mają wskazane źródło.

## Wyniki implementacji

- Tutor dostaje jawne numery wszystkich linii snapshotu; instrukcja zabrania kopiowania prefiksów. Stare propozycje nadal chroni porównanie snapshotu przed zastosowaniem.
- Wyszukiwanie rozpoznaje nazwy kwalifikowane i camelCase; JS indeksuje też metody, Markdown SDK i kroki poradników wraz z kodem. Java zachowuje pełny znaleziony fragment.
- Testy runtime JS sprawdzają faktyczny ruch wroga z przykładu survival oraz zatrzymanie jednorazowego efektu. Test javac kompiluje przykłady platformówki, fal i efektu.
- Wykryto wcześniej istniejący błąd testu EngineGuide: traktował wpisy sekcji Playground jak klasy .java. Ograniczono porównanie klas do wpisów innych niż Playground.
- Przegląd Luna wykrył brak CharacterController2D przed FollowTarget2D; test odtworzył błąd, a poprawka została zastosowana w obu językach.
- IAB i Edge nie połączyły się z lokalnym serwerem (timeout). Zapisano CH-24 Java / CH-9 Web; brak potwierdzenia wizualnego laptop/mobile.
- Nie wykonano push ani deploy; nie wygenerowano nowych atlasów sprite.

- Uzupełnienie: Java Lab załadował się w Edge poza izolacją. Zweryfikowano modal poradników, tekst i kod, przewijanie oraz Escape/przywrócenie fokusu; zrzuty w rozmowie. Web i mobile pozostają wizualnie niesprawdzone.
- Build Java Lab: PASS.

## Końcowa weryfikacja

- Java: 33/33 testy w 6 plikach; Web: 38/38 testy w 5 plikach. Jednorazowe uruchomienia z jednym workerem, projekty sekwencyjnie.
- Oba npm run build zakończone kodem 0; git diff --check bez błędów.
- Testy backendu używają atrap odpowiedzi dostawcy i sprawdzają rzeczywisty wysyłany kontekst oraz pętlę narzędzi. Rozmowa z żywym modelem po wdrożeniu pozostaje do sprawdzenia.
- Zmiany lokalne, bez commit/push/deploy. Nowe sprity i atlasy animacji pozostają następnym etapem.

## Priorytet po zgłoszeniu uczniów: zawieszanie i autorzy wiadomości

- [x] Odtworzyć błąd wyglądu po dwóch wiadomościach ucznia i zastąpić nth-child jawną rolą.
- [x] Przerwanie/zamknięcie panelu anuluje request i odrzuca spóźnione odpowiedzi.
- [x] Przerwana odpowiedź pozostaje w historii z oznaczeniem zarówno w UI, jak i kontekście modelu.
- [x] Klient ma 65 s limitu na cały request (także po nagłówkach SSE), backend i endpoint Vercel wspólny budżet 50 s.
- [x] Vercel przekazuje SSE, a klient kończy po done bez czekania na zamknięcie połączenia.
- [x] Błędy HTTP gateway, sieci, token-count, przerwanego strumienia i długości odpowiedzi mają rozróżnialne, bezpieczne komunikaty.
- [x] Live model: oba laby wskazały linię 4, jump() i źródło dokumentacji. Raport docs/tutor-live-verification-2026-12-02.md.
- [x] UI desktop/mobile: oba laby zachowują dwóch kolejnych autorów user po HTTP 504 i osobną odpowiedź assistant po SSE. Zapisano zrzuty przed/po.
- [x] Końcowe testy i build po najnowszym zgłoszeniu.

Generowanie atlasów odłożono na rzecz pilnej naprawy tutora. Nie zmieniano limitów rate/concurrency.

- Dodatkowa regresja: przerwany fragment >8000 znaków zatruwał następne zapytania. Fragment ograniczono do 7500 znaków z widocznym oznaczeniem skrócenia oraz przerwania w kontekście modelu. Test odtworzył błąd i przeszedł po poprawce.
- Java ma jawnie maxDuration=60 s dla endpointów AI na Vercelu; backend kończy się przed tym limitem (50 s), klient po 65 s.

### Wyniki regresji po zgłoszeniu autorów/zawieszania

Java: 37 testów (7 plików, w tym 10 testów komponentu po dodaniu przypadku długiej przerwanej odpowiedzi). Web: 42 testy (6 plików, w tym 7 testów komponentu). Wszystkie objęte zmianą testy przeszły; uruchomienia sekwencyjne z jednym workerem. Przerwane fragmenty są jawnie oznaczone także w historii wysyłanej do modelu.

Build Java i Web zakończone kodem 0. Limity rate/concurrency pozostają bez zmian. Brak push/deploy.
