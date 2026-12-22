import { playgroundProject } from './playground.js';

export const shooterProject = {
  ...playgroundProject,
  files: {
    ...playgroundProject.files,
    'game.js': `import { PlayerController } from './components/PlayerController.js';
import { Spawner } from './components/Spawner.js';
import { Health } from './components/Health.js';

class Arena extends GameLab.Game {
  onCreate() {
    this.startRound();
  }

  startRound() {
    this.score = 0;
    this.createObject('Grass').addComponent(new GameLab.TileMap('grass', 32));

    const player = this.createObject('Player');
    player.setPosition(320, 180);
    player.addComponent(new GameLab.Sprite(GameLab.Assets.PLAYER01, 36, 36));
    player.addComponent(new GameLab.CircleCollider2D(12)).layer = GameLab.Layers.PLAYER;
    player.addComponent(new GameLab.TopDownCharacterController2D());
    player.addComponent(new Health(8));
    player.addComponent(new PlayerController());
    this.player = player;

    const camera = this.createObject('Camera').addComponent(new GameLab.Camera2D());
    camera.follow(player);
    player.addComponent(new Spawner(camera));
  }

  onUpdate() {
    if (this.player.destroyed && this.input.isKeyPressed(GameLab.Keys.R)) {
      for (const object of this.getObjects()) object.destroy();
      this.startRound();
    }
  }

  onDrawUI() {
    const x = GameLab.Screen.width / 2;
    const y = GameLab.Screen.height / 2;
    if (this.player.destroyed) {
      this.canvas.drawRect(x, y, 300, 70, '#12243a');
      this.canvas.drawText('Koniec gry • Wynik ' + this.score, x, y - 12);
      this.canvas.drawText('R — zagraj jeszcze raz', x, y + 12);
      return;
    }
    const dir = this.player.requireComponent(GameLab.CharacterController2D).getDirection();
    this.canvas.drawLine(x + dir.x * 21, y + dir.y * 21, x + dir.x * 31, y + dir.y * 31, '#ffffff', 4);
    const hp = this.player.requireComponent(Health).hp;
    this.canvas.drawRect(101, 22, 184, 28, '#12243a');
    this.canvas.drawText('HP ' + hp + ' / 8     Wynik ' + this.score, 101, 22, 14);
  }
}

GameLab.run(Arena, { canvas: '#game' });
`,
    'components/PlayerController.js': `import { Bullet } from './Bullet.js';

export class PlayerController extends GameLab.Component {
  cooldown = 0;

  onUpdate(delta) {
    const keys = this.game.input;
    const x = Number(keys.isKeyDown('d')) - Number(keys.isKeyDown('a'));
    const y = Number(keys.isKeyDown('s')) - Number(keys.isKeyDown('w'));
    const body = this.requireComponent(GameLab.CharacterController2D);
    body.move(x, y, 150);

    this.cooldown -= delta;
    if (keys.isKeyDown(GameLab.Keys.SPACE) && this.cooldown <= 0) {
      const dir = body.getDirection();
      Bullet.fire(this.gameObject, dir, GameLab.Layers.ENEMY);
      this.cooldown = 0.22;
    }
  }
}
`,
    'components/Bullet.js': `export class Bullet {
  static fire(owner, dir, targets) {
    if (dir.lengthSquared() === 0) return;
    const shot = owner.game.createObject('Bullet');
    shot.setPosition(owner.transform.x, owner.transform.y);

    const friendly = targets === GameLab.Layers.ENEMY;
    const color = friendly ? '#70ffff' : '#ff4038';
    shot.addComponent(GameLab.ShapeRenderer.circle(7, '#202535'));
    shot.addComponent(GameLab.ShapeRenderer.circle(5, color)).order = 1;
    const hitbox = shot.addComponent(new GameLab.CircleCollider2D(5).asTrigger());
    hitbox.layer = GameLab.Layers.PROJECTILE;
    hitbox.mask = targets;

    const speed = friendly ? 360 : 135;
    const flight = shot.addComponent(new GameLab.Projectile2D(dir.x, dir.y, speed, 2, owner));
    flight.hitLayers = targets;
  }
}
`,
    'components/Health.js': `export class Health extends GameLab.Component {
  constructor(hp) {
    super();
    this.hp = hp;
  }

  onTrigger(other) {
    if (!other.hasComponent(GameLab.Projectile2D) || this.hp <= 0) return;
    this.hp--;
    const popup = this.game.createObject('Damage');
    popup.setPosition(this.transform.x, this.transform.y - 20);
    popup.addComponent(new GameLab.FloatingText('-1', 0.55, 24));

    if (this.hp === 0) {
      if (this.gameObject !== this.game.player && !this.game.player.destroyed) this.game.score++;
      this.gameObject.destroy();
    }
  }
}
`,
    'components/Spawner.js': `import { Health } from './Health.js';
import { EnemyGun } from './EnemyGun.js';

export class Spawner extends GameLab.Component {
  constructor(camera) {
    super();
    this.camera = camera;
    this.timer = 0;
  }

  onUpdate(delta) {
    this.timer -= delta;
    if (this.timer > 0) return;
    this.timer = 2;
    if (this.game.findAll('Enemy').length >= 7) return;

    const point = this.camera.randomOutside(40);
    const enemy = this.game.createObject('Enemy');
    enemy.setPosition(point.x, point.y);
    enemy.addComponent(new GameLab.Sprite('slime-red', 32, 32));
    enemy.addComponent(new GameLab.CircleCollider2D(11)).layer = GameLab.Layers.ENEMY;
    enemy.addComponent(new GameLab.CharacterController2D());
    enemy.addComponent(new Health(2));

    const brain = enemy.addComponent(new GameLab.Brain2D());
    brain.speed = 85;
    brain.ifNear(GameLab.Layers.PLAYER, 90).then(GameLab.BrainAction.ESCAPE);
    brain.ifNear(GameLab.Layers.PLAYER, 150).then(GameLab.BrainAction.STOP);
    brain.otherwise(GameLab.Layers.PLAYER, GameLab.BrainAction.CHASE);
    enemy.addComponent(new EnemyGun());
  }
}
`,
    'components/EnemyGun.js': `import { Bullet } from './Bullet.js';

export class EnemyGun extends GameLab.Component {
  cooldown = 1.2;

  onUpdate(delta) {
    const target = this.requireComponent(GameLab.Brain2D).target;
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
    }
  }
}
`,
  },
};
