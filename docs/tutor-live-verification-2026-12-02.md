# Weryfikacja na żywo tutora — 2026-12-02

Wykonano jedno bezpośrednie wywołanie `createTutorHandler` lokalnego backendu Web Lab do OpenAI. Klucz był już skonfigurowany; nie wyświetlano ani nie kopiowano sekretu. Wysłano wyłącznie syntetyczny plik `game.js` z CRLF, pustymi liniami i komentarzem TODO; `allowEdits=false`, `includeDocs=true`.

Tutor wskazał TODO w linii 4, metodę `PlatformerCharacterController2D.jump()` oraz źródło `[src/data/gameLabApi.js · PlatformerCharacterController2D · Ruch i kolizje]`, z przykładem `controller.jump()`. Webowy backend nie zwraca strukturalnego pola `context.docs`, więc źródło oceniono na podstawie odpowiedzi tutora.

Testów i buildów nie uruchamiano. Próba odbyła się z eskalowanym dostępem sieciowym po tym, jak zwykły sandbox blokował `fetch` (`TypeError`).

## Aktywna praca z kontekstem i dokumentacją

Po doprecyzowaniu instrukcji wykonano próbę z nowym 83-liniowym plikiem oraz starą wypowiedzią asystenta odmawiającą dostępu do plików. Przy wyłączonej edycji tutor poprawnie podał 83 linie i końcowy komentarz, bez prośby o ponowne wklejenie. Jawna prośba o przeszukanie bazy wywołała rzeczywiste narzędzie wyszukiwania i odpowiedź opartą na API. Przy włączonej edycji powstała propozycja domknięcia brakującej klamry w aktualnym pliku.

Poprawka Java z żywej odpowiedzi przeszła javac z rzeczywistym SDK; poprawka JS przeszła analizę składni przez JavaScript. W pierwszej odpowiedzi JS wychwycono pomylenie this.input w scenie z this.game.input w komponencie; instrukcję rozróżnienia odbiorcy doprecyzowano i kolejna żywa odpowiedź użyła poprawnego this.input. Doprecyzowano również minimalne naprawy, aby zachować bieżący kod zamiast zastępować plik szkieletem.

Wszystkie wywołania używały wyłącznie syntetycznych plików i istniejącej konfiguracji API. Nie modyfikowano projektów uczniów. Wymuszane jest pierwsze wyszukiwanie przy jawnej prośbie; dalsze wywołania pozostają auto i mają dotychczasowy limit rund.
