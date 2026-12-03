# Ścieżki, animacje i sekwencje wielu obiektów

## SplinePath i PathFollower

SplinePath opisuje trasę w pikselach świata. PathFollower jest komponentem, który ustawia pozycję GameObjectu na tej trasie. Nie dodaje kolizji ani omijania przeszkód. Nie steruj równocześnie tym samym obiektem przez PathFollower i CharacterController2D.

Fabryki: `SplinePath.polyline(points)` — łamana z 2–128 punktów; `quadratic(a,b,c)` — kwadratowy Bézier; `cubic(a,b,c,d)` — sześcienny Bézier; `circle(x,y,radius)` — okrąg. Punkty są kopiowane. W Javie punkt to Vector2, tablica to Vector2[]; w JS punkt ma x i y.

`getPoint(t)` zwraca nowy wektor dla t w [0,1]. `getTangent(t)` zwraca jednostkową styczną albo wektor zerowy przy zdegenerowanej trasie. `getLength()` to długość w px, dla krzywych przybliżona na 256 odcinkach. `getPointAtDistance(distance)` odczytuje pozycję po przebyciu dystansu, a nie po liniowej zmianie parametru Béziera. Dystans jest ograniczany do końców ścieżki.

Java — w onCreate(), obiekt platform jest już utworzony:
```java
SplinePath path = SplinePath.cubic(new Vector2(40,180), new Vector2(180,20),
    new Vector2(360,300), new Vector2(560,160));
PathFollower follow = platform.addComponent(new PathFollower(path,120));
follow.mode = "ping-pong";
follow.rotateToPath = true;
```

JavaScript — w onCreate(), obiekt platform jest już utworzony:
```javascript
const path = GameLab.SplinePath.cubic({x:40,y:180}, {x:180,y:20},
  {x:360,y:300}, {x:560,y:160});
const follow = platform.addComponent(new GameLab.PathFollower(path,120));
follow.mode = 'ping-pong';
follow.rotateToPath = true;
```

Efekt: platform porusza się po krzywej z prędkością 120 px/s. `once` zatrzymuje na końcu, `loop` zawija na początek (na niezamkniętej trasie oznacza skok), `ping-pong` wraca w przeciwnym kierunku. `play()`, `stop()` i `restart()` sterują ruchem; restart zeruje dystans. WORLD: pauza gry zatrzymuje ruch. Nie dodawaj ponownie delty do speed.

## ActionSequence — jedna sekwencja, kilka GameObjectów

ActionSequence jest komponentem właściciela, lecz jego akcje mogą pracować na dowolnej liczbie obiektów. `call(action)` wykonuje funkcję raz; `delay(seconds)` odczekuje czas WORLD. `play()` zaczyna od początku, a podczas działania jest bezpiecznym no-op. `isRunning()` pozwala zablokować ponowne rozpoczęcie kombo lub interakcji. Limit to 64 kroki. Akcje są wykonywane przy aktualizacji komponentu, nie w samej metodzie play.

Java — door i player są istniejącymi GameObjectami:
```java
ActionSequence enter = player.addComponent(new ActionSequence());
enter.call(() -> Tweens.rotation(door,-Math.PI/2,0.3))
    .delay(0.3)
    .call(() -> Tweens.position(player,car.transform.x,car.transform.y,0.5))
    .delay(0.5)
    .call(() -> Tweens.rotation(door,0,0.3))
    .delay(0.3)
    .call(() -> enableCarControls())
    .onCancel(() -> restorePlayerControls())
    .play();
```

JavaScript — te same obiekty:
```javascript
const enter = player.addComponent(new GameLab.ActionSequence());
enter.call(() => GameLab.Tweens.rotation(door,-Math.PI/2,0.3))
  .delay(0.3)
  .call(() => GameLab.Tweens.position(player,car.transform.x,car.transform.y,0.5))
  .delay(0.5)
  .call(() => GameLab.Tweens.rotation(door,0,0.3))
  .delay(0.3)
  .call(() => enableCarControls())
  .onCancel(() => restorePlayerControls())
  .play();
```

enableCarControls i restorePlayerControls są metodami/funkcjami ucznia. Przed rozpoczęciem sprawdź odległość, zajętość auta i stan postaci; wyłącz jej sterowanie na czas animacji. Do obrotu drzwi wokół zawiasu potrzebny jest komponent aktualizujący środek drzwi względem zawiasu — sam Tween obraca obiekt wokół środka. Nie ma automatycznej hierarchii parent-child.

Równoległe akcje: w jednym call uruchom tween drzwi oraz tween kamery, a następnie użyj delay równego dłuższemu czasowi. Nie trzeba dodawać osobnego grafu ani wielu koordynatorów.

`cancel()` zatrzymuje przyszłe kroki i wywołuje onCancel najwyżej raz. Wyłączenie lub usunięcie właściciela także anuluje sekwencję. onComplete uruchamia się po zakończeniu. Sekwencja nie cofa dowolnych skutków ubocznych: zachowaj referencje do uruchomionych Tween i anuluj je w onCancel, przywróć widoczność oraz sterowanie. Nie usuwaj właściciela, zanim skończysz cleanup.

## Kombo i skille bez dodatkowej architektury

Kroki call/delay zbuduj raz w onCreate; przy kolejnych naciśnięciach wywołuj tylko play, aby nie dopisywać tych samych kroków. Własny komponent przechowuje cooldown w sekundach, referencję do ActionSequence i dwie metody wykonujące atak. Przy przycisku sprawdza `cooldown <= 0` oraz `!sequence.isRunning()`, ustawia cooldown i uruchamia sekwencję. Każdy atak może jednocześnie zadawać obrażenia, tworzyć HitSlash2D, uruchamiać Audio i Camera2D.shake. Feedback jest skutkiem reguły gry, nie drugim systemem obrażeń.

## Co jest w katalogu animacji

Assets zawiera 118 pojedynczych grafik, a nie gotowe klipy chodzenia i ataku. SpriteAnimator odtwarza wskazaną tablicę tekstur przy zadanym FPS. Przykładowe sekwencje w dokumentacji: FIREBALL → IMPACT → EXPLOSION, kolory SLIME oraz stan zwykły/wciśnięty przycisku. To demonstracje składania klatek, nie kompletne animacje postaci. Tweens.position/scale/rotation/shake zapewnia animacje proceduralne. Efekty ParticleEmitter2D, Lightning2D i HitSlash2D są opisane w EFFECTS.md.

## Inspiracje i granice lokalnego API

Wzorce: rozdzielenie zachowania postaci od feedbacku i blokowanie niezgodnych akcji z More Mountains Character Abilities/Feedbacks; komponowanie wielu animacji w jednej osi czasu z GSAP Timeline. Implementacja Lab jest własna i celowo mniejsza. Nie importuje Unity, MoreMountains, InventoryEngine ani GSAP. Tutor używa wyłącznie powyższych klas i rzeczywistych sygnatur lokalnego SDK.

- https://topdown-engine-docs.moremountains.com/character-abilities.html
- https://topdown-engine-docs.moremountains.com/feedback.html
- https://topdown-engine-docs.moremountains.com/scenes.html
- https://gsap.com/docs/v3/GSAP/Timeline/
