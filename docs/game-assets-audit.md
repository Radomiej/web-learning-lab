# Sprite’y i animacje — stan 2026-12-02

Wspólny manifest zawiera 118 grafik oraz aliasy. Brak pola animations, atlasów klipów i katalogu public/game-assets/animations w bieżącym checkout.

SpriteAnimator istnieje w obu runtime’ach: można animować tablicę istniejących grafik, ustawić FPS oraz loop=false. Poradniki pokazują dwuklatkowy efekt FIREBALL → EXPLOSION. To nie jest animacja chodu postaci.

## Kolejność rozbudowy
1. Platformówka: bohater idle/run/jump/fall/land; wspólny pivot stóp, odbicie flipX.
2. Survival i action RPG: slime idle/walk/attack/takeHit/death; potem bat i skeleton. Zachować centralny pivot obecnych sprite’ów.
3. Point and click: chestOpen/chestClose oraz drzwi zamknięte/otwarte; oddzielić stan zagadki od końca animacji.
4. Zbieranie: coinSpin i gemPulse; animacja graficzna nie zmienia collidera ani nagrody.

Istniejący projekt docs/superpowers/specs/2026-11-17-mob-animations-design.md opisuje 90 klipów dla 15 mobów. W tym etapie nie wygenerowano nowych atlasów. Przed ich podłączeniem wymagane: przezroczystość, stała skala i kotwica, brak obcięcia klatek, porównanie klatki bazowej, kontrola loop i ostatniej klatki, zgodne metadane Java/JS oraz podgląd w obu runtime’ach.
