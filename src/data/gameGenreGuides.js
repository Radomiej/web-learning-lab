export const arenaGuide = {
  id: 'shooter', title: 'Arena strzelców',
  description: 'Steruj graczem, strzelaj w kierunku ruchu i unikaj pocisków wrogów.',
  steps: [
      {
        chapters: ["g2d.input","g2d.scene"],
        title: "Gracz",
        file: "game.js",
        method: "startRound",
        lesson: 703,
        api: "Camera2D",
        text: "GameObject to obiekt sceny. Sprite nadaje mu wygląd, a CircleCollider2D wyznacza obszar kontaktu. Własny PlayerController czyta klawisze, TopDownCharacterController2D wykonuje ruch. Kamera śledzi gracza dzięki follow(player).",
        effect: "Przytrzymaj D. Bohater zostaje na środku, a trawa przesuwa się w lewo.",
        code: `const player = this.createObject('Player');
player.setPosition(320, 180);
player.addComponent(new GameLab.Sprite(GameLab.Assets.PLAYER01, 36, 36));
player.addComponent(new GameLab.CircleCollider2D(12)).layer = GameLab.Layers.PLAYER;
player.addComponent(new GameLab.TopDownCharacterController2D());
player.addComponent(new Health(8));
player.addComponent(new PlayerController());
this.player = player;

const camera = this.createObject('Camera').addComponent(new GameLab.Camera2D());
camera.follow(player);
player.addComponent(new Spawner(camera));`,
      },
      {
        chapters: ["g2d.projectiles"],
        title: "Strzał",
        file: "components/PlayerController.js",
        method: "onUpdate",
        lesson: 707,
        api: "CharacterController2D",
        text: "Najpierw move ustawia kierunek z WASD. getDirection() pamięta ostatni niezerowy kierunek, na starcie w prawo. Spacja powtarza strzał po upływie 0,22 s. Pole cooldown odmierza ten czas.",
        effect: "Naciśnij W i D, puść oba klawisze, potem spację. Biała kreska i pociski wskazują prawy górny róg.",
        code: `body.move(x, y, 150);

this.cooldown -= delta;
if (keys.isKeyDown(GameLab.Keys.SPACE) && this.cooldown <= 0) {
  const dir = body.getDirection();
  Bullet.fire(this.gameObject, dir, GameLab.Layers.ENEMY);
  this.cooldown = 0.22;
}`,
      },
      {
        chapters: ["g2d.projectile-types"],
        title: "Pocisk",
        file: "components/Bullet.js",
        method: "fire",
        lesson: 720,
        api: "Projectile2D",
        text: "Twoja klasa Bullet tworzy pocisk w pozycji strzelca. Wbudowany Projectile2D normalizuje kierunek, pomija właściciela i usuwa pocisk po trafieniu lub po 2 s. targets to warstwa celu. Dla gracza wybierz GameLab.Layers.ENEMY, dla wroga GameLab.Layers.PLAYER.",
        effect: "Turkusowa kula leci z prędkością 360 px/s. Czerwona leci 135 px/s i przelatuje przez innych wrogów.",
        code: `const hitbox = shot.addComponent(new GameLab.CircleCollider2D(5).asTrigger());
hitbox.layer = GameLab.Layers.PROJECTILE;
hitbox.mask = targets;

const speed = friendly ? 360 : 135;
const flight = shot.addComponent(new GameLab.Projectile2D(dir.x, dir.y, speed, 2, owner));
flight.hitLayers = targets;`,
      },
      {
        chapters: ["g2d.waves","g2d.camera"],
        demo: "camera",
        title: "Spawn",
        file: "components/Spawner.js",
        method: "onUpdate",
        lesson: 709,
        api: "Camera2D",
        text: "Spawner to Twój komponent tworzący wrogów. Dostaje kamerę w konstruktorze. randomOutside(40) losuje punkt świata 40 px za krawędzią widoku. Połowa grafiki ma 16 px, więc cała postać zaczyna poza kadrem.",
        effect: "Pierwszy wróg powstaje przy starcie, kolejni co 2 s. Na planszy jest najwyżej siedmiu. Ruszaj się i obserwuj krawędzie.",
        code: `this.timer -= delta;
if (this.timer > 0) return;
this.timer = 2;
if (this.game.findAll('Enemy').length >= 7) return;

const point = this.camera.randomOutside(40);
const enemy = this.game.createObject('Enemy');
enemy.setPosition(point.x, point.y);
enemy.addComponent(new GameLab.Sprite('slime-red', 32, 32));
enemy.addComponent(new GameLab.CircleCollider2D(11)).layer = GameLab.Layers.ENEMY;
enemy.addComponent(new GameLab.CharacterController2D());
enemy.addComponent(new Health(2));`,
      },
      {
        chapters: ["g2d.enemy-tactics","g2d.enemy-ai"],
        demo: "distance",
        title: "Decyzja AI",
        file: "components/Spawner.js",
        method: "onUpdate",
        lesson: 714,
        api: "Brain2D",
        text: "Brain2D sprawdza reguły od góry. Pierwsze dopasowanie wybiera ruch względem najbliższego gracza. Odległość licz między pozycjami obu obiektów. Na tym samym wrogu zostaw jeden komponent wybierający ruch.",
        effect: "Podejdź do wroga, potem się oddal. Do 90 px ucieka, powyżej 90 do 150 px stoi, dalej goni. Bez celu stoi.",
        code: `const brain = enemy.addComponent(new GameLab.Brain2D());
brain.speed = 85;
brain.ifNear(GameLab.Layers.PLAYER, 90).then(GameLab.BrainAction.ESCAPE);
brain.ifNear(GameLab.Layers.PLAYER, 150).then(GameLab.BrainAction.STOP);
brain.otherwise(GameLab.Layers.PLAYER, GameLab.BrainAction.CHASE);
enemy.addComponent(new EnemyGun());`,
      },
      {
        chapters: ["g2d.weapons"],
        title: "Ostrzał",
        file: "components/EnemyGun.js",
        method: "onUpdate",
        lesson: 711,
        api: "Vector2",
        text: "Dodaj własny EnemyGun po Brain2D, żeby odczytać bieżący cel. Oblicz aim, odejmując pozycję wroga od pozycji gracza. Wektor zawsze wskazuje gracza, nawet gdy wróg ucieka. Bardzo dalekich wrogów usuń, żeby zwolnić miejsce.",
        effect: "Zbliż się na 160 px. Wróg strzela najwyżej raz na 1,8 s. Zmień kierunek po strzale, aby uniknąć kuli.",
        code: `const target = this.requireComponent(GameLab.Brain2D).target;
if (!target) return;
const aim = new GameLab.Vector2(
  target.transform.x - this.transform.x,
  target.transform.y - this.transform.y
);
if (aim.length() > 2 * Math.max(GameLab.Screen.width, GameLab.Screen.height)) {
  this.gameObject.destroy();
  return;
}

this.cooldown -= delta;
if (aim.length() <= 160 && this.cooldown <= 0) {
  Bullet.fire(this.gameObject, aim, GameLab.Layers.PLAYER);
  this.cooldown = 1.8;
}`,
      },
      {
        chapters: ["g2d.health"],
        title: "Trafienie",
        file: "components/Health.js",
        method: "onTrigger",
        lesson: 710,
        api: "FloatingText",
        text: "Własny komponent Health ma osobne HP dla każdej postaci. Trigger wykrywa kontakt bez blokowania ruchu. Po trafieniu odejmij 1 HP i pokaż liczbę nad celem. Przy zerze usuń postać.",
        effect: "Traf wroga dwa razy. Znika, a wynik rośnie o 1. Gracz ma 8 HP. Po przegranej naciśnij R.",
        code: `if (!other.hasComponent(GameLab.Projectile2D) || this.hp <= 0) return;
this.hp--;
const popup = this.game.createObject('Damage');
popup.setPosition(this.transform.x, this.transform.y - 20);
popup.addComponent(new GameLab.FloatingText('-1', 0.55, 24));

if (this.hp === 0) {
  if (this.gameObject !== this.game.player && !this.game.player.destroyed) this.game.score++;
  this.gameObject.destroy();
}`,
      },
  ],
};

export const gameGenreGuides = [
  arenaGuide,
  { id: 'platformer', title: 'Platformówka', description: 'Skacz po platformach, omijaj zagrożenia i doprowadź gracza do mety.', steps: [
    { title: '1. Zbuduj scenę i podłoże', text: 'W game.js w onCreate utwórz gracza, widoczny prostokąt i collider. GameLab.Game, GameObject, ShapeRenderer i Collider2D są wbudowane; MyGame jest Twoją klasą.', code: 'const floor = this.createObject("Floor");\nfloor.setPosition(320, 430);\nfloor.addComponent(new GameLab.ShapeRenderer(640, 40, "#47715e"));\nfloor.addComponent(new GameLab.Collider2D(640, 40));', effect: 'Widać i czuć szeroką, nieruchomą platformę na dole sceny.' },
    { title: '2. Dodaj skok i sterowanie', text: 'Wklej pierwszą część do MyGame.onCreate po Floor. PlayerInput jest Twoją klasą; jego pole move dostaje referencję zwróconą przez addComponent. Poniższy onUpdate to kompletna metoda tej klasy: klawisze odczytuje z this.game.input.', code: 'const player = this.createObject("Player");\nplayer.setPosition(90, 380);\nplayer.addComponent(new GameLab.ShapeRenderer(28, 36, "#55b8a5"));\nplayer.addComponent(new GameLab.Collider2D(24, 34));\nconst move = player.addComponent(new GameLab.PlatformerCharacterController2D());\nplayer.addComponent(new PlayerInput(move));\n\n// Własna klasa PlayerInput extends GameLab.Component:\nconstructor(move) { super(); this.move = move; }\nonUpdate(delta) {\n  const x = (this.game.input.isKeyDown(GameLab.Keys.D) ? 1 : 0)\n          - (this.game.input.isKeyDown(GameLab.Keys.A) ? 1 : 0);\n  this.move.walk(x);\n  if (this.game.input.isKeyPressed(GameLab.Keys.SPACE)) this.move.jump();\n}', effect: 'A/D ustawia ruch poziomy. Nowe naciśnięcie Spacji wywołuje jump(); kontroler sprawdza możliwość skoku.' },
    { title: '3. Dodaj przeszkodę i cel', text: 'Dodaj platformę boczną oraz obiekt celu z triggerem. Własny komponent Goal reaguje na onTrigger i kończy poziom raz.', code: 'const goal = this.createObject("Goal");\ngoal.setPosition(570, 370);\ngoal.addComponent(new GameLab.ShapeRenderer(24, 48, "#ffd166"));\ngoal.addComponent(new GameLab.Collider2D(24, 48).asTrigger());\ngoal.addComponent(new Goal());', effect: 'Po dotknięciu żółtego celu komponent Goal może wyświetlić ekran zwycięstwa.' },
  ] },
  { id: 'action-rpg', title: 'Action RPG', description: 'Walka w czasie rzeczywistym, przeciwnicy, łupy i rozwój postaci.', steps: [
    { title: '1. Przygotuj arenę i bohatera', text: 'Utwórz mapę z TileMap albo ściany z colliderami. TopDownCharacterController2D porusza bohatera w dwóch osiach; własny PlayerInput wybiera kierunek.', code: 'const hero = this.createObject("Hero");\nhero.setPosition(320, 240);\nhero.addComponent(new GameLab.Sprite(GameLab.Assets.PLAYER01));\nhero.addComponent(new GameLab.CircleCollider2D(12));\nhero.addComponent(new GameLab.TopDownCharacterController2D());\nhero.addComponent(new PlayerInput());', effect: 'Bohater porusza się po arenie; grafika i ruch są wbudowane komponenty, PlayerInput jest Twoją klasą.' },
    { title: '2. Dodaj wrogów i zdrowie', text: 'Health i EnemyAI napisz jako własne komponenty. Przeciwnik wybiera cel w EnemyAI, a CharacterController2D wykonuje pościg. onTrigger zadaje obrażenia tylko raz na kontakt.', code: 'const enemy = this.createObject("Enemy");\nenemy.setPosition(420, 240);\nenemy.addComponent(new GameLab.Sprite("slime-red"));\nenemy.addComponent(new GameLab.CircleCollider2D(12));\nenemy.addComponent(new GameLab.CharacterController2D());\nenemy.addComponent(new Health(3));\nenemy.addComponent(new EnemyAI(hero));', effect: 'Wróg podąża za bohaterem; jego HP i reguły trafienia należą do własnych klas.' },
    { title: '3. Zlicz doświadczenie i łup', text: 'W komponencie Loot ustaw collider jako trigger. Po kontakcie z bohaterem dodaj XP i usuń łup, aby nagroda nie naliczała się ponownie.', code: 'onTrigger(other) {\n  if (!other.hasTag("player")) return;\n  other.requireComponent(PlayerStats).addXp(10);\n  this.gameObject.destroy();\n}', effect: 'Podniesienie klejnotu dodaje 10 XP i usuwa obiekt z mapy.' },
    { title: 'Efekt trafienia: krótka animacja sprite’ów', text: 'SpriteAnimator animuje istniejący Sprite na tym samym obiekcie. Wstaw do MyGame.onCreate po utworzeniu wroga; loop=false zatrzymuje sekwencję. To dwie grafiki efektu, nie pełna animacja postaci; katalog nie zawiera klatek idle/walk.', code: 'const hit = this.createObject("HitEffect");\nhit.setPosition(420, 240);\nhit.addComponent(new GameLab.Sprite(GameLab.Assets.FIREBALL));\nconst animation = hit.addComponent(new GameLab.SpriteAnimator(\n  [GameLab.Assets.FIREBALL, GameLab.Assets.EXPLOSION], 8));\nanimation.loop = false;', effect: 'Istniejący Sprite zmienia się z FIREBALL na EXPLOSION; sekwencja nie zapętla się.' },
  ] },
  { id: 'survival', title: 'Survival arena', description: 'Przetrwaj fale przeciwników, zbieraj doświadczenie i wybieraj ulepszenia.', steps: [
    { title: '1. Utwórz gracza i zegar rundy', text: 'W MyGame.onCreate utwórz gracza. Game nie jest GameObject i nie ma addComponent, dlatego komponent RoundManager podłącz do osobnego obiektu Round.', code: 'const player = this.createObject("Player");\nplayer.setPosition(320, 240);\nplayer.addComponent(new GameLab.Sprite(GameLab.Assets.PLAYER01));\nplayer.addComponent(new GameLab.CircleCollider2D(12));\nplayer.addComponent(new GameLab.TopDownCharacterController2D());\nplayer.addComponent(new PlayerInput());\nconst round = this.createObject("Round");\nround.addComponent(new RoundManager(player));', effect: 'RoundManager działa jako własny komponent obiektu Round, a referencję do Player dostaje w konstruktorze.' },
    { title: '2. Twórz fale wrogów', text: 'Schemat do własnej klasy RoundManager: spawnTimer ustaw na 0 w konstruktorze, player pochodzi z konstruktora, a delta jest parametrem onUpdate. Wroga tworzysz z widocznym Sprite, colliderem i wbudowanym FollowTarget2D.', code: 'constructor(player) {\n  super(); this.player = player; this.spawnTimer = 0;\n}\nonUpdate(delta) {\n  this.spawnTimer -= delta;\n  if (this.spawnTimer <= 0) {\n    const enemy = this.game.createObject("Enemy");\n    enemy.setPosition(20, 240);\n    enemy.addComponent(new GameLab.Sprite("slime-red"));\n    enemy.addComponent(new GameLab.CircleCollider2D(10));\n    enemy.addComponent(new GameLab.CharacterController2D());\n    enemy.addComponent(new GameLab.FollowTarget2D(this.player));\n    this.spawnTimer = 1.5;\n  }\n}', effect: 'Po pierwszej aktualizacji i następnie co 1,5 s pojawia się widoczny przeciwnik śledzący gracza. Schemat wymaga konstruktora pokazanego wyżej.' },
    { title: '3. Nagroda i wybór ulepszenia', text: 'Schemat do własnego komponentu PlayerStats: stats to this.requireComponent(PlayerStats), a XP i próg są polami własnej klasy. Obiekt UpgradeMenu utwórz wcześniej; setActive(boolean) jest metodą GameObject.', code: 'if (stats.xp >= stats.nextLevelXp) {\n  stats.level++;\n  stats.xp -= stats.nextLevelXp;\n  this.game.pause();\n  this.game.find("UpgradeMenu").setActive(true);\n}', effect: 'Awans wstrzymuje świat i włącza wcześniej utworzony UpgradeMenu.' },
    { title: 'Animuj pocisk lub wybuch', text: 'Do obiektu Effect najpierw dodaj wbudowany Sprite, potem SpriteAnimator. loop=false ustawia jednorazowy efekt; dwie grafiki nie tworzą klatek animacji postaci.', code: 'const effect = this.createObject("Effect");\neffect.setPosition(320, 220);\neffect.addComponent(new GameLab.Sprite(GameLab.Assets.FIREBALL));\nconst animation = effect.addComponent(new GameLab.SpriteAnimator(\n  [GameLab.Assets.FIREBALL, GameLab.Assets.EXPLOSION], 8));\nanimation.loop = false;', effect: 'Sprite przechodzi z FIREBALL w EXPLOSION; brak klatek idle/walk w katalogu.' },
  ] },
  { id: 'point-and-click', title: 'Point and click', description: 'Wskaż obiekty kursorem, zbieraj przedmioty i rozwiązuj zagadki.', steps: [
    { title: '1. Zbuduj ekran lokacji', text: 'Użyj TileMap jako tła lub dużego Sprite. UI i obiekty świata mają osobne role; lokację oraz Inventory napiszesz samodzielnie.', code: 'const room = this.createObject("Room");\nroom.addComponent(new GameLab.Sprite("wood"));\nconst clue = this.createObject("Clue");\nclue.setPosition(250, 210);\nclue.addComponent(new GameLab.Sprite("chest"));\nclue.addComponent(new GameLab.Collider2D(36, 30));', effect: 'Na ekranie widać lokację i wskazówkę z obszarem klikalnym.' },
    { title: '2. Odczytaj kliknięcie', text: 'Schemat do własnego komponentu ClickClue. clueCollider jest pobranym wcześniej komponentem clue; kamera to Camera2D dodana do obiektu Camera w onCreate. Bounds opisuje prostokąt collidera.', code: 'if (this.game.input.isMousePressed(GameLab.InputManager.MOUSE_LEFT)) {\n  const screen = this.game.input.getPointerPosition();\n  if (screen) {\n    const cameraObject = this.game.find("Camera");\n    const camera = cameraObject.getComponent(GameLab.Camera2D);\n    const world = camera.screenToWorld(screen);\n    const bounds = this.clueCollider.getBounds();\n    if (world.x >= bounds.left && world.x <= bounds.right\n        && world.y >= bounds.top && world.y <= bounds.bottom) {\n      this.inspectClue();\n    }\n  }\n}', effect: 'Kliknięcie wewnątrz obszaru collidera wywołuje własną metodę inspectClue.' },
    { title: '3. Zbieraj przedmioty i zmieniaj lokację', text: 'Własne Inventory przechowuje nazwane przedmioty. onTrigger reaguje na kontakt, a Twoja metoda sprawdza kombinację klucza z drzwiami.', code: 'if (this.inventory.has("key") && this.clicked("Door")) {\n  this.game.find("Door").destroy();\n  this.game.find("NextRoom").setActive(true);\n}', effect: 'Kliknięcie drzwi z kluczem odblokowuje przejście do następnej lokacji.' },
  ] },
];
