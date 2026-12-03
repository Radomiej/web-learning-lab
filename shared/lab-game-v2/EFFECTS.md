# Cząstki i efekty trafienia

Efekt jest grafiką, nie regułą obrażeń. Health, trafienie pocisku i wybór kolejnego celu należą do kodu gry. SDK udostępnia ParticleEmitter2D, Lightning2D oraz HitSlash2D w Java i JS.

![Chain lightning A→B→C, płomień, żar i kierunkowy ślad cięcia](screenshots/effects-showcase.png)

## ParticleEmitter2D: płomień i żar

Emiter przechowuje ograniczoną pulę cząstek wewnątrz jednego komponentu, bez tworzenia osobnego GameObject dla każdej iskry. `flame()` daje płomień, a `embers()` żar i unoszące się iskry. Cząstka zachowuje pozycję świata po przesunięciu źródła.

Kod w onCreate sceny:

```java
GameObject torch=createObject("Torch").setPosition(200,300);
ParticleEmitter2D flame=torch.addComponent(ParticleEmitter2D.flame());
flame.setSeed(42);
flame.rate=60;
```

```js
const torch=this.createObject("Torch").setPosition(200,300);
const flame=torch.addComponent(GameLab.ParticleEmitter2D.flame());
flame.setSeed(42);
flame.rate=60;
```

`rate` to liczba cząstek/s (0..4096), `lifetime` to sekundy, `speed` px/s, `direction` i `spread` radiany, `gravity` px/s², `size` px. Y rośnie w dół: direction=-PI/2 i ujemna gravity unoszą iskry. `maxParticles` jest liczbą całkowitą 1..256 (domyślnie 128). Nadmiar jest odrzucany, nie odkładany w nieskończoną kolejkę. Kolor efektu ma zapis #RRGGBB; efekt sam wygasza alpha i rozmiar.

`stop()` wyłącza emisję, pozostawiając istniejące cząstki do wygaśnięcia. `emitting=true` wznawia emisję. `burst(20)` emituje jednorazową porcję także po stop; najpierw dodaj komponent do obiektu. `getParticleCount()` zwraca liczbę żywych cząstek.

## Lightning2D: od jednego miejsca do drugiego, również łańcuch

Przekaż 2–16 punktów świata. Każdy odcinek dokładnie łączy końce; `jitter` odchyla jedynie punkty pośrednie. Geometria jest losowana raz, więc nie drga zależnie od FPS. `seed` ustaw przed pierwszą klatką. `setPoints` kopiuje nowe punkty i przebudowuje geometrię, nie resetuje czasu; pozwala jawnie śledzić ruchome cele. `getPoints` zwraca kopię.

```java
GameObject effect=createObject("Lightning");
effect.addComponent(new Lightning2D(new Vector2[]{
    new Vector2(100,150),new Vector2(260,90),new Vector2(420,230)
},.3));
effect.addComponent(new DestroyAfter(.35));
```

```js
const effect=this.createObject("Lightning");
effect.addComponent(new GameLab.Lightning2D([
  {x:100,y:150},{x:260,y:90},{x:420,y:230}
],.3));
effect.addComponent(new GameLab.DestroyAfter(.35));
```

Dwa punkty dają zwykłą błyskawicę; trzy lub więcej tworzą chain. To nie jest automatyczny dobór przeciwników: wybierz ich przez physics.findNearest/queryRadius i przekaż pozycje. Powtarzające się punkty są dozwolone, zerowe odcinki pomijane. Współrzędne muszą być skończone i mieć wartość bezwzględną nie większą niż 10⁷. `thickness` oznacza dodatnią grubość, `jitter` nieujemne odchylenie w px.

## HitSlash2D: ślad cięcia

Właściciel określa środek łuku. Kierunek `(dx,dy)` wskazuje środek zamachu; `(0,0)` oznacza prawo. `radius` jest w pikselach, czas w sekundach, `arc` w radianach (0..2PI], a `thickness` w pikselach. Łuk odsłania się i wygasa.

```java
GameObject slash=createObject("Slash").setPosition(300,200);
slash.addComponent(new HitSlash2D(1,0,45,.22));
slash.addComponent(new DestroyAfter(.3));
```

```js
const slash=this.createObject("Slash").setPosition(300,200);
slash.addComponent(new GameLab.HitSlash2D(1,0,45,.22));
slash.addComponent(new GameLab.DestroyAfter(.3));
```

HitSlash2D i Lightning2D po czasie usuwają tylko swój komponent, zachowując właściciela. `DestroyAfter(seconds)` jawnie usuwa cały obiekt — dodawaj go do osobnego efektu, nie do gracza. Używamy nazwy DestroyAfter, aby nie rezerwować popularnej nazwy własnego komponentu Lifetime.

## Kamera, czas i rysowanie

Efekty domyślnie używają sekund WORLD i zatrzymują się podczas pauzy. Obsługują `space`, `layer`, `order` w zwykłej kolejce rysowania; domyślne order=10. Emiter przechowuje cząstki w świecie, lightning punkty świata, a slash podąża za środkiem właściciela. Wymiary i kierunki efektu ustawiaj jego polami — obrót/skala Transform nie przekształca już wyemitowanych cząstek ani punktów świata.

`canvas.drawLine(x1,y1,x2,y2,color,width)` daje prosty odcinek. Grubość musi być dodatnia; zerowa długość niczego nie rysuje. Używa istniejącej komendy prostokąta, więc działa także przez most Java/TeaVM bez nowego formatu komend. Poświata błyskawicy jest warstwą półprzezroczystej geometrii, nie shaderem bloom.

Screen przedstawia rzeczywisty runtime JS. Odpowiednik Java ma osobny test kompilacji i wykonania JVM; nie jest to dowód uruchomienia gry na fizycznej konsoli Orbit.
