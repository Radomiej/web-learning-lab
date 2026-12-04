# Wspólne API Lab Game 2D v2

Scena dziedziczy po `Game`, zachowanie po `Component`. Java importuje `engine.*`; JavaScript używa przestrzeni `GameLab`. Kod lekcji różni się składnią, typami i przekazywaniem klasy: `Player.class` w Javie, `Player` w JavaScript.

| API | Kontrakt |
| --- | --- |
| `game.createObject(name)` | Nowy GameObject ze stabilnym ID w scenie. |
| `object.setPosition(x,y)` | Środek obiektu w pikselach świata; zwraca obiekt. |
| `object.addComponent(instance)` | Dodaje nowy komponent; zwraca komponent. |
| `getComponent(Type)` | Pierwszy zgodny typ lub `null`. |
| `getComponents(Type)` | Kopia listy zgodnych komponentów; uwzględnia dziedziczenie. |
| `requireComponent(Type)` | Komponent lub błąd konfiguracji. |
| `removeComponent(instance/Type)`, `removeComponents(Type)` | Usunięcie pojedynczego komponentu lub wszystkich zgodnego typu. |
| `game.getObjectsWith(Type...)` | Przecięcie indeksów komponentów; kopia wyników w kolejności ID. Pierwsze zapytanie o typ buduje jego indeks; zmiany aktualizują go na bieżąco. |
| `addTag(tag)`, `removeTag(tag)`, `hasTag(tag)`, `getTags()` | Tagi obiektu; `game.getObjectsWithTag(tag)` zwraca kopię wyników indeksu. |
| `collider.onContactEnter(Type, callback)` | Raz przy rozpoczęciu kontaktu z obiektem mającym dany komponent. Zwraca funkcję odpięcia (`Runnable` w Javie). Po rozdzieleniu kolejny kontakt wywołuje callback ponownie. |
| `game.pause()/resume()/isPaused()` | Pauza WORLD; UI i unscaled time pozostają aktywne. |
| `time.deltaTime/elapsed` | Sekundy WORLD. Krok jest ograniczony do 0,1 s. |
| `time.unscaledDeltaTime/unscaledElapsed` | Sekundy niezależne od pauzy, z tym samym limitem kroku. |

Zapytania komponentów i tagów obejmują także nieaktywne obiekty i wyłączone komponenty; usunięte obiekty nie występują w wynikach. Rejestry należą do konkretnej sceny.

`component.setEnabled(false)` i `object.setActive(false)` natychmiast unieważniają indeks fizyki oraz resetują fokus i rozpoczęte naciśnięcia przycisków. Używaj tych metod przy zmianie stanu w obu językach. Java udostępnia także pola publiczne; bezpośrednie zmiany `enabled`/`active` wymagają `physics.refresh()` przed kolejnym zapytaniem w tej samej aktualizacji. Reset UI dla nieaktywnych przycisków odbywa się również na początku klatki.

Grafika:

```java
player.addComponent(new Sprite(Assets.PLAYER01));
player.addComponent(new CircleCollider2D(12));
ProgressBar hp = hud.addComponent(new ProgressBar(200,20));
hp.setProgress(50);
```

```js
player.addComponent(new GameLab.Sprite(GameLab.Assets.PLAYER01));
player.addComponent(new GameLab.CircleCollider2D(12));
const hp = hud.addComponent(new GameLab.ProgressBar(200,20));
hp.setProgress(50);
```

`Sprite` i `ShapeRenderer` mają `space`, `layer`, `order`. Domyślne `space="world"`; `"screen"` oraz aktywny UITransform tworzą UI. Kolejność jest stabilna: świat, ekran, layer, order, kolejność utworzenia i dodania. `rotation` jest liczbą w radianach; `scale` i `visualOffset` zmieniają grafikę bez zmiany bryły kolizji.

Collider2D(width,height) i CircleCollider2D(radius) mają jawne rozmiary. `collider.asTrigger()` (albo `isTrigger=true`) czyni bryłę wykrywającą bez blokowania ruchu; `collider.getBounds()` zwraca jej krawędzie (`{left,top,right,bottom}`; w Javie typ `Bounds`, dla koła kwadrat opisany na promieniu). `layer` i `mask` filtrują obie strony kontaktu; nazwane warstwy to `Layers.DEFAULT`, `ENEMY`, `PLAYER`, `PROJECTILE`, `PICKUP`, `WALL` i `ALL` (Java `Layers`, JavaScript `GameLab.Layers`). `physics.overlaps(a,b)` sprawdza stykanie dwóch obiektów bez emisji kontaktów — obiekt bez włączonego collidera nigdy nie koliduje. Spatial hash wybiera lokalne pary; analityczne sprawdzanie całego odcinka ruchu zapobiega przechodzeniu przez cienkie ściany. Ciała zachodzące na siebie (np. spawn lub `setPosition` wewnątrz bryły) rozdzielają się wzdłuż najkrótszej drogi wyjścia: korektę dzielą po połowie dwa kontrolery, a ciało bez `CharacterController2D` pozostaje nieruchome. Gęsty obszar może mieć wiele rzeczywistych kontaktów; koszt zależy od lokalnych kandydatów.

`physics.queryRadius` i `findNearest` korzystają z indeksu przestrzeni. Java współdzieli jego snapshot w danej klatce; `setPosition` i zmiany komponentów unieważniają cache. Po bezpośrednim przestawieniu pól Transform lub wymiarów bryły podczas fazy aktualizacji wywołaj `physics.refresh()` przed kolejnym zapytaniem. Faza fizyki sama odświeża indeks po aktualizacji WORLD. JavaScript śledzi także zmiany pól pozycji i wymiarów.

`CharacterController2D.move(x,y,speed)` normalizuje kierunek i sam uwzględnia czas. Granice ustawia `game.setWorldBounds(x,y,width,height)`. Canvas nie tworzy granic świata.

`UITransform(width,height)` ma `anchor`, opcjonalny `pivot`, `getBounds()` i `getCenter()`. `ProgressBar.setValue(value,max)` przelicza procent; max=0 daje 0%. `Button` korzysta z dziewięciu części grafiki i zachowuje narożniki przy zmianie rozmiaru. Kliknięcie i Enter/Space aktywują przycisk po zwolnieniu.

Tween jest komponentem obiektu. `Tweens.position/scale/rotation/shake` zwracają uchwyt z `cancel()` oraz `onComplete(callback)`. Zakończenie naturalne wywołuje callback raz; anulowanie i zniszczenie nie wywołują go. Rejestracja po zakończeniu, także po czasie zero, wywołuje nowy callback od razu. Shake usuwa tylko swój wkład do visualOffset.

Wejście: [InputManager](INPUT.md). Dźwięk: [Audio](AUDIO.md). Katalog: [manifest assetów](assets/manifest.json). Definicje kursu i scenariuszy są danymi; ich obecność nie oznacza wykonania wszystkich testów zgodności.

### Ekran konsoli

Canvas ma stałą **rozdzielczość logiczną 640×480 px**: `game.canvas.width/height` i `getViewportWidth/Height` zawsze zwracają wymiary logiczne. Podgląd skaluje ekran letterboxem (zachowane proporcje, `image-rendering: pixelated`); współrzędne myszy i wszystkich komend są podawane w pikselach logicznych. Pod spodem ekranu konsola pokazuje FPS, średni czas klatki z 3 s, maksimum oraz wciśnięte klawisze, a pad ekranowy generuje kody `ACTION_*` — zobacz [INPUT.md](INPUT.md).

### Audio w skrócie

`game.audio.playNote("C4")` gra pojedynczą nutę, `game.audio.play(song, loop)` odtwarza `new Song(tempo)` ze ścieżkami `sequencer("square").notes("C4:1 E4:1")`. Szczegóły: [AUDIO.md](AUDIO.md).

### ShapeRenderer: prostokąt i koło

Dotychczasowy konstruktor `new ShapeRenderer(width, height, color)` rysuje prostokąt.
Koło: Java `object.addComponent(ShapeRenderer.circle(12, "#ffd166"));`,
JS `object.addComponent(GameLab.ShapeRenderer.circle(12, "#ffd166"));`.
Fabryka ustawia `shape="circle"` i `radius` w pikselach; zmiana `radius` zmienia promień.
Promień musi być skończony i nieujemny (0 daje niewidoczny kształt).
Pozycja oznacza środek. Kamera, warstwy, UITransform, rotation, scale i visualOffset
działają tak jak przy prostokącie. Skala nierównomierna zmienia koło w elipsę.
Collider dodaje się osobno — wygląd koła nie tworzy kolizji.

### Ostatni kierunek postaci

`CharacterController2D.getDirection()` zwraca kopię znormalizowanego ostatniego
niezerowego kierunku przekazanego do `move`. Początkowo jest to `(1,0)`.
Wywołanie `move(0,0,speed)` zatrzymuje ruch i zachowuje kierunek patrzenia.
Zmiana otrzymanej kopii nie zmienia stanu kontrolera. Broń może użyć tego kierunku
do strzału po zatrzymaniu postaci. Kierunek jest zamierzony, także przy blokującej ścianie.


## Szukanie obiektów: nazwy, tagi, komponenty i warstwy

`find(name)` zwraca pierwszy nieusunięty obiekt o dokładnej nazwie albo null. `findAll(name)` zwraca wszystkie o tej nazwie. Nazwy nie muszą być unikalne. `getObjectsInLayer(mask)` wybiera obiekty z colliderem na dowolnej warstwie maski.

Łącz filtry przez `query()`:

```java
for(GameObject unit:query().tagged("unit","selected")
        .with(CharacterController2D.class).activeOnly().all()) {
    unit.requireComponent(CharacterController2D.class).move(1,0,80);
}
```

```js
const units=this.query().tagged("unit","selected")
  .with(GameLab.CharacterController2D).activeOnly().all();
```

`named(name)`, `tagged(tags...)`, `with(types...)`, `onLayers(mask)` łączą się przez AND. Wszystkie podane tagi i komponenty muszą pasować; maska warstw to OR. `all()` daje świeżą kopię uporządkowaną według ID, a `first()` obiekt lub null. Zachowane zapytanie ponownie sprawdza aktualny stan po zmianie nazwy, tagu, warstwy lub komponentów. Domyślnie obejmuje także inactive i wyłączone komponenty; `activeOnly()` filtruje aktywność obiektu. Do aktywnej fizyki w obszarze użyj `physics.queryRadius`.

`Layers.bit(6)` daje pierwszą własną warstwę (64). Indeksy 0..5 zajmują istniejące stałe, dopuszczalne są 0..30. `Layers.combine(PLAYER,WALL)` składa maskę OR. Pusta lista daje `NONE=0`. Kontakt wymaga wzajemnego dopuszczenia obu mask. Tagi nie zmieniają fizyki; `Sprite.layer` określa rysowanie, a `Collider2D.layer` filtrowanie kontaktów.

Platformówka przy `isGrounded()` sprawdza obie maski. Po `setPosition(checkpointX,checkpointY)` wywołaj `resetVerticalMotion()` na PlatformerCharacterController2D, aby przerwać spadanie.

UI: [panele nine-patch, przyciski, etykiety, paski i FloatingText ze screenami](UI.md).


## Efekty oraz OR/NOT w zapytaniach

[ParticleEmitter2D, płomień i żar, Lightning2D, HitSlash2D i DestroyAfter — kod i screen](EFFECTS.md).

`query().tagged("unit").anyTag("blue","red").withoutTag("dead").all()` wybiera jednostki nieoznaczone dead, mające blue lub red. tagged to AND, anyTag to jeden zbiór OR, withoutTag wyklucza dowolny z podanych tagów. Wyniki i activeOnly mają te same reguły co wcześniej. To podstawowe filtry, nie zagnieżdżony język zapytań.

`canvas.drawLine(x1,y1,x2,y2,color,width)` rysuje odcinek o dodatniej grubości przez istniejący protokół rect; zerowa długość niczego nie rysuje. Przykład: Java `getGame().canvas.drawLine(100,150,160,230,"#ffffff",3)`; JS `this.game.canvas.drawLine(100,150,160,230,"#ffffff",3)`.

## Błędy konfiguracji ruchu

CharacterController2D oraz jego podklasy wymagają aktywnego Collider2D lub CircleCollider2D na tym samym GameObject. Kolejność dodania komponentów w onCreate gry nie ma znaczenia. Brak collidera zgłasza błąd podczas uruchomienia, a usunięcie lub wyłączenie podczas gry — przy kolejnym ruchu lub kroku fizyki. Wyłączony kontroler nie wymaga collidera, dopóki go nie włączysz.

Przykład: `Obiekt Enemy → CharacterController2D: brakuje Collider2D. Dodaj lub włącz Collider2D (także CircleCollider2D) na tym samym obiekcie.`

W Java błąd we własnym komponencie podaje obiekt, klasę i callback, np. `Obiekt Enemy → EnemyAI.onUpdate(): IllegalArgumentException: Predkosc musi byc dodatnia`. Oryginalny opis wyjątku pozostaje widoczny. Dostępny plik/metoda i linia są pokazywane bez zgadywania. Ślad techniczny można rozwinąć w konsoli.
