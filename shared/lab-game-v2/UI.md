# Interfejs gry

Nine-patch zachowuje narożniki grafiki, rozciągając jej środek. Panel `NinePatch(width,height)` i przycisk `Button(width,height)` korzystają z atlasów UI. Pole `texture` wybiera grafikę, a `border` rozmiar narożników na ekranie. Elementy nie wymagają collidera.

![Panele, przyciski, etykiety i trzy paski wartości](screenshots/ui-gallery.png)

## Panel i etykieta

Etykieta to `TextRenderer`. W Javie importuj `engine.*`, w JS użyj `GameLab`. Kod należy do `onCreate` sceny.

```java
createObject("Panel").setPosition(320,180).addComponent(new NinePatch(300,160));
TextRenderer label=createObject("Label").setPosition(320,130)
    .addComponent(new TextRenderer("Zdrowie",20,"#ffffff"));
label.space="screen";
```

```js
this.createObject("Panel").setPosition(320,180).addComponent(new GameLab.NinePatch(300,160));
const label=this.createObject("Label").setPosition(320,130)
  .addComponent(new GameLab.TextRenderer("Zdrowie",20,"#ffffff"));
label.space="screen";
```

Panel ma domyślnie `order=-1`, etykieta i przycisk `0`, FloatingText `100`. `layer` i `order` porządkują rysowanie, niezależnie od `collider.layer`. UITransform jest opcjonalny: dodaje kotwicę i pivot względem ekranu. Własne `onDrawUI` wykonuje się po standardowych rendererach — do tła pod etykietą użyj NinePatch.

## Przyciski i paski

`ProgressBar.setProgress(75)` oznacza 75%, a `setValue(3,4)` daje ten sam wynik. `max<=0` daje 0%. Paski mają oddzielne `frame`, `track` i `fill`; wybierz komplet HP, XP albo GOLD z Assets.

`Button.onClick` to `Runnable` w Javie i funkcja w JS. Aktywacja następuje po zwolnieniu wewnątrz przycisku. Przy nakładających się przyciskach pierwszeństwo ma wierzchni według layer/order i kolejności dodania. Tab i Shift+Tab wybierają kontrolkę; Enter/Spacja aktywują ją. Żółty obrys pokazuje fokus. Shift+Escape oddaje fokus stronie.

## FloatingText

`FloatingText(text,seconds,rise)` przesuwa napis o rise pikseli w górę przez seconds sekund i usuwa **cały obiekt właściciela**. Utwórz osobny obiekt. Domyślne wartości to 0,8 s i 40 px. `space="screen"` tworzy napis HUD; domyślny `world` reaguje na kamerę.

```java
createObject("XP").setPosition(200,150).addComponent(new FloatingText("+10 XP",.8,40));
```

```js
this.createObject("XP").setPosition(200,150).addComponent(new GameLab.FloatingText("+10 XP",.8,40));
```

![Komunikat o obrażeniach unoszony po kliknięciu](screenshots/ui-floating-text.png)

## Pauza

Button, ProgressBar i FloatingText działają w fazie UI również po `pause()`. Ruch świata i jego czas zatrzymują się. Napis działa przez czas UI; nie trzymaj go na obiekcie gracza.

![Interfejs działa przy zatrzymanym świecie](screenshots/ui-paused.png)

Screeny pochodzą z rzeczywistego lokalnego podglądu JavaScript. Odpowiednik Java sprawdzono przez javac i wykonanie sceny; screeny nie są dowodem osobnego renderu TeaVM.
