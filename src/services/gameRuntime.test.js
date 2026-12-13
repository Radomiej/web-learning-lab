import { createGameLab } from './gameRuntime.js';
import { playgroundProject } from '../data/playground.js';

function fixture() {
  const context = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = document.createElement('canvas');
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
  canvas.getBoundingClientRect = () => ({ width: 400, height: 300 });
  document.body.append(canvas);
  const requestAnimationFrame = vi.fn(() => 42);
  const cancelAnimationFrame = vi.fn();
  const lab = createGameLab({ window, document, requestAnimationFrame, cancelAnimationFrame, skipAssetLoading: true });
  return { lab, canvas, requestAnimationFrame, cancelAnimationFrame };
}

afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks(); });

test('empty playground boots the engine without default objects or control instructions', () => {
  const { lab, canvas } = fixture(); canvas.id = 'game';
  new Function('GameLab', playgroundProject.files['game.js'])(lab);
  expect(lab.snapshot().objects).toEqual([]);
  expect(lab.snapshot().commands).toEqual([{ op: 'clear', color: '#0b2033' }]);
  lab.dispose();
});

test('frozen Keys constants mirror raw key names and drive input queries', () => {
  const { lab, canvas } = fixture();
  class Scene extends lab.Game {}
  lab.run(Scene, { canvas });
  expect(Object.isFrozen(lab.Keys)).toBe(true);
  expect(lab.Keys.SPACE).toBe('Space');
  expect(lab.Keys.ACTION_A).toBe('ACTION_A');
  lab.current.input.setKey(' ', true);
  expect(lab.current.input.isKeyDown(lab.Keys.SPACE)).toBe(true);
  lab.current.input.setKey(lab.Keys.ACTION_A, true);
  expect(lab.current.input.isKeyDown('ACTION_A')).toBe(true);
  lab.current.input.consumeKey(lab.Keys.ACTION_A);
  expect(lab.current.input.isKeyDown(lab.Keys.ACTION_A)).toBe(false);
  lab.dispose();
});

test('camera follows a moving world object, handles resize and leaves HUD in screen space', () => {
  const { lab, canvas } = fixture();
  class Move extends lab.Component { onUpdate(delta) { this.transform.x += 100 * delta; } }
  class Scene extends lab.Game {
    onCreate() {
      const player = this.createObject('Player'); player.setPosition(100, 80);
      player.addComponent(new lab.Sprite('player'));
      player.addComponent(new Move());
      const hud = this.createObject('HUD').setPosition(10,24).addComponent(new lab.TextRenderer(() => `X: ${player.transform.x}`));hud.space='screen';
      const cameraObject = this.createObject('Camera');
      this.camera = cameraObject.addComponent(new lab.Camera2D()); this.camera.follow(player);
    }
  }
  lab.run(Scene, { canvas });
  const state = lab.evaluateScenario({ width: 320, height: 200, steps: 10 });
  expect(state.objects[0].x).toBe(200);
  expect(state.commands.find(c => c.op === 'sprite')).toMatchObject({ x: 200, screenX: 160, screenY: 100 });
  expect(state.commands.find(c => c.op === 'text')).toMatchObject({ text: 'X: 200', x: 10, y: 24 });
  const resized = lab.evaluateScenario({ phases: [{ steps: 1, width: 600, height: 400 }] });
  expect(resized.commands.find(c => c.op === 'sprite')).toMatchObject({ screenX: 300, screenY: 200 });
  lab.current.camera.shake(5, 0.2); lab.current.step(0.1);
  expect(lab.snapshot().commands.find(c => c.op === 'sprite').screenX).not.toBe(320);
  expect(lab.snapshot().commands.find(c => c.op === 'text')).toMatchObject({ x: 10, y: 24 });
  lab.current.step(0.1);
  expect(lab.snapshot().commands.find(c => c.op === 'sprite').screenX).toBe(320);
  lab.current.camera.enabled = false; lab.current.step(0);
  expect(lab.snapshot().camera).toEqual({ x: 0, y: 0 });
  lab.dispose();
});

test('exposes Java-parity aliases and runs onDrawBackground before tilemap and renderers', () => {
  const { lab, canvas } = fixture();
  class Background extends lab.Component {
    onDrawBackground() { this.getGame().canvas.drawRect(0, 0, 640, 480, '#000011'); }
  }
  class Scene extends lab.Game {
    onCreate() {
      this.createObject('Ground').addComponent(new lab.TileMap('grass', 32));
      this.createObject('Bg').addComponent(new Background());
      this.createObject('Player').setPosition(50, 50).addComponent(new lab.ShapeRenderer({ width: 16, height: 16, color: '#ffffff' }));
    }
  }
  lab.run(Scene, { canvas });
  lab.current.step(0);
  const commands = lab.snapshot().commands;
  const bgIndex = commands.findIndex(c => c.op === 'rect' && c.width === 640);
  expect(bgIndex).toBeGreaterThan(0);
  expect(commands.findIndex(c => c.op === 'tilemap')).toBeGreaterThan(bgIndex);
  expect(lab.current.getCameraView()).toEqual({ x: 0, y: 0 });
  expect(lab.current.canvas.getWidth()).toBe(640);
  expect(lab.current.canvas.getHeight()).toBe(480);
  lab.current.canvas.drawCenteredText('OK', 10, 10, '#fff');
  expect(lab.snapshot().commands.at(-1)).toMatchObject({ op: 'text', text: 'OK', align: 'center' });
  expect(new lab.Component().getGame()).toBe(null);
  expect(lab.current.find('Bg').getComponent(Background).getGame()).toBe(lab.current);
  lab.dispose();
});

test('control hint is an optional component and hides while canvas has focus', () => {
  const { lab, canvas } = fixture();
  class Scene extends lab.Game {
    onCreate() {
      const hud = this.createObject('HUD');
      hud.addComponent(new lab.ControlsHint('WASD: ruch'));
    }
  }
  lab.run(Scene, { canvas });
  expect(lab.snapshot().commands.some(c => c.text === 'WASD: ruch')).toBe(true);
  canvas.focus(); lab.current.step(0);
  expect(lab.snapshot().commands.some(c => c.op === 'text')).toBe(false);
  canvas.blur(); lab.current.step(0);
  expect(lab.snapshot().commands.some(c => c.text === 'WASD: ruch')).toBe(true);
  lab.dispose();
});

test('runs components, renders shapes and stops the old loop on restart', () => {
  const { lab, canvas, cancelAnimationFrame } = fixture();
  const destroyed = vi.fn();
  class Controller extends lab.Component {
    onUpdate(delta) { this.transform.x += 100 * delta; }
    onDestroy() { destroyed(); }
  }
  class Scene extends lab.Game {
    onCreate() {
      this.createObject('Player').setPosition(100, 80)
        .addComponent(new lab.ShapeRenderer({ width: 32, height: 32, color: '#123456' }));
      this.find('Player').addComponent(new Controller());
    }
  }
  lab.run(Scene, { canvas });
  lab.current.step(0.1);
  expect(lab.snapshot().objects[0].x).toBe(110);
  expect(lab.snapshot().commands.some(c => c.op === 'rect' && c.x === 110)).toBe(true);
  lab.run(Scene, { canvas });
  expect(destroyed).toHaveBeenCalledOnce();
  expect(cancelAnimationFrame).toHaveBeenCalledWith(42);
  lab.dispose();
});

test('scenario resets state, simulates keys and distinguishes held from pressed', () => {
  const { lab, canvas } = fixture();
  class Scene extends lab.Game {
    onCreate() { this.count = 0; }
    onUpdate() {
      if (this.input.isKeyPressed('Space')) this.count++;
      this.canvas.drawText(`Punkty: ${this.count}`, 10, 20);
    }
  }
  lab.run(Scene, { canvas });
  const result = lab.evaluateScenario({ keys: ['Space'], steps: 10, delta: 0.1 });
  expect(result.commands.find(c => c.op === 'text').text).toBe('Punkty: 1');
  expect(lab.evaluateScenario({ steps: 1 }).commands.find(c => c.op === 'text').text).toBe('Punkty: 0');
  canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
  expect(lab.current.input.isKeyDown('ArrowRight')).toBe(true);
  canvas.dispatchEvent(new Event('blur'));
  expect(lab.current.input.isKeyDown('ArrowRight')).toBe(false);
  lab.dispose();
});

test('controller respects boundaries and triggers destroy a coin only once', () => {
  const { lab, canvas } = fixture();
  class Move extends lab.Component {
    onUpdate() { this.getComponent(lab.CharacterController2D).move(1, 0, 100); }
    onTrigger(other) { if (other.name === 'Coin') { this.game.points++; other.destroy(); } }
  }
  class Scene extends lab.Game {
    onCreate() {
      this.points = 0;
      const player = this.createObject('Player').setPosition(30, 50);
      player.addComponent(new lab.ShapeRenderer({ width: 20, height: 20 }));
      player.addComponent(new lab.Collider2D(20,20));
      player.addComponent(new lab.CharacterController2D());
      player.addComponent(new Move());
      const coin = this.createObject('Coin').setPosition(60, 50);
      coin.addComponent(new lab.ShapeRenderer({ width: 20, height: 20 }));
      coin.addComponent(new lab.Collider2D().asTrigger());
      this.setWorldBounds(0,0,100,100);
    }
    onUpdate() { this.canvas.drawText(`Punkty: ${this.points}`, 10, 20); }
  }
  lab.run(Scene, { canvas });
  const state = lab.evaluateScenario({ width: 100, height: 100, steps: 20, delta: 0.1 });
  expect(state.objects).toHaveLength(1);
  expect(state.objects[0].x).toBe(90);
  expect(state.commands.find(c => c.op === 'text').text).toBe('Punkty: 1');
  lab.dispose();
});

test('built-in component identities survive renamed/minified constructor names', () => {
  const { lab, canvas } = fixture();
  const original = lab.ShapeRenderer.name;
  Object.defineProperty(lab.ShapeRenderer, 'name', { value: 'a', configurable: true });
  class Scene extends lab.Game {
    onCreate() { this.createObject('Player').addComponent(new lab.ShapeRenderer()); }
  }
  try {
    lab.run(Scene, { canvas });
    expect(lab.snapshot().objects[0].components).toEqual(['ShapeRenderer']);
  } finally { lab.dispose(); Object.defineProperty(lab.ShapeRenderer, 'name', { value: original }); }
});

test('a body that starts inside a collider can always move back out instead of locking', () => {
  const { lab, canvas } = fixture();
  let player, controller;
  class Push extends lab.Component {
    onUpdate() { controller.move(this.game.input.isKeyDown('ArrowRight') ? 1 : -1, 0, 60); }
  }
  class Scene extends lab.Game {
    onCreate() {
      const wall = this.createObject('Wall').setPosition(140, 100);
      wall.addComponent(new lab.Collider2D(20, 100));
      // Teleported 3px into the right face (e.g. setPosition or a bounds clamp).
      player = this.createObject('Player').setPosition(141, 100);
      player.addComponent(new lab.CircleCollider2D(12));
      controller = player.addComponent(new lab.CharacterController2D());
      player.addComponent(new Push());
    }
  }
  lab.run(Scene, { canvas });
  lab.current.step(0.1);
  // Embedded bodies are ejected through the nearest face, then stay free.
  expect(player.transform.x).toBeGreaterThan(161);
  const escaped = player.transform.x;
  lab.current.input.setKey('ArrowRight', true);
  lab.current.step(0.1);
  lab.current.input.setKey('ArrowRight', false);
  expect(player.transform.x).toBeGreaterThan(escaped);
  lab.dispose();
});

test('two controllers that spawn overlapped unglue instead of staying merged', () => {
  const { lab, canvas } = fixture();
  class Press extends lab.Component {
    constructor(dx) { super(); this.dx = dx; }
    onUpdate() { this.getComponent(lab.CharacterController2D).move(this.dx, 0, 60); }
  }
  class Scene extends lab.Game {
    onCreate() {
      const a = this.createObject('A').setPosition(0, 0);
      a.addComponent(new lab.CircleCollider2D(12)); a.addComponent(new lab.CharacterController2D()); a.addComponent(new Press(1));
      const b = this.createObject('B').setPosition(18, 0);
      b.addComponent(new lab.CircleCollider2D(12)); b.addComponent(new lab.CharacterController2D()); b.addComponent(new Press(-1));
    }
  }
  lab.run(Scene, { canvas });
  for (let i = 0; i < 10; i++) lab.current.step(0.1);
  const a = lab.current.find('A'), b = lab.current.find('B');
  expect(Math.hypot(a.transform.x - b.transform.x, a.transform.y - b.transform.y)).toBeGreaterThanOrEqual(23.99);
  expect(b.transform.x).toBeGreaterThan(a.transform.x);
  lab.dispose();
});

test('a box body embedded in a wall can still escape along the wall', () => {
  const { lab, canvas } = fixture();
  let player, controller;
  class Push extends lab.Component {
    onUpdate() { controller.move(0, this.game.input.isKeyDown('ArrowDown') ? 1 : -1, 60); }
  }
  class Scene extends lab.Game {
    onCreate() {
      const wall = this.createObject('Wall').setPosition(140, 100);
      wall.addComponent(new lab.Collider2D(20, 40));
      player = this.createObject('Player').setPosition(147, 100);
      player.addComponent(new lab.Collider2D(10, 10));
      controller = player.addComponent(new lab.CharacterController2D());
      player.addComponent(new Push());
    }
  }
  lab.run(Scene, { canvas });
  lab.current.input.setKey('ArrowDown', true);
  lab.current.step(0.1);
  expect(player.transform.y).toBeGreaterThan(100);
  const slid = player.transform.y;
  lab.current.step(0.1);
  lab.current.input.setKey('ArrowDown', false);
  expect(player.transform.y).toBeGreaterThan(slid);
  lab.dispose();
});

test('collider API: asTrigger, derived circle size, bounds, Layers and guarded overlaps', () => {
  const { lab, canvas } = fixture();
  class Move extends lab.Component { onUpdate() { this.requireComponent(lab.CharacterController2D).move(1, 0, 400); } }
  class Scene extends lab.Game {
    onCreate() {
      const wall = this.createObject('Wall').setPosition(100, 100);
      wall.addComponent(new lab.Collider2D(40, 20));
      const coin = this.createObject('Coin').setPosition(200, 100);
      coin.addComponent(new lab.CircleCollider2D(10).asTrigger());
      const ghost = this.createObject('Ghost').setPosition(130, 300);
      // An object without a collider has no physical body.
      const mover = this.createObject('Mover').setPosition(100, 300);
      mover.addComponent(new lab.Collider2D(20, 20));
      mover.addComponent(new lab.CharacterController2D());
      mover.addComponent(new Move());
    }
  }
  lab.run(Scene, { canvas });
  const game = lab.current;
  expect(Object.isFrozen(lab.Layers)).toBe(true);
  expect(lab.Layers).toMatchObject({ DEFAULT: 1, ENEMY: 2, PLAYER: 4, PROJECTILE: 8, PICKUP: 16, WALL: 32, ALL: 0x7fffffff });
  const wall = game.find('Wall').getComponent(lab.Collider2D);
  expect(wall.layer).toBe(lab.Layers.DEFAULT); expect(wall.mask).toBe(lab.Layers.ALL);
  expect(wall.isTrigger).toBe(false);
  expect(wall.asTrigger()).toBe(wall); expect(wall.isTrigger).toBe(true); wall.isTrigger = false;
  expect(wall.getBounds()).toEqual({ left: 80, top: 90, right: 120, bottom: 110 });
  const circle = game.find('Coin').getComponent(lab.CircleCollider2D);
  expect(circle.isTrigger).toBe(true);
  expect(circle.width).toBe(20); expect(circle.height).toBe(20);
  expect(() => { circle.width = 40; }).toThrow('Ustaw radius');
  circle.radius = 15; expect(circle.width).toBe(30);
  expect(circle.getBounds()).toEqual({ left: 185, top: 85, right: 215, bottom: 115 });
  expect(new lab.Projectile2D(1, 0).hitLayers).toBe(lab.Layers.ALL);
  const wallObject = game.find('Wall'), coin = game.find('Coin'), ghost = game.find('Ghost'), mover = game.find('Mover');
  expect(game.physics.overlaps(wallObject, coin)).toBe(false);
  coin.setPosition(100, 100);
  expect(game.physics.overlaps(wallObject, coin)).toBe(true);
  expect(game.physics.overlaps(wallObject, ghost)).toBe(false);
  wall.enabled = false;
  expect(game.physics.overlaps(wallObject, coin)).toBe(false);
  wall.enabled = true; coin.setPosition(200, 100);
  game.step(0.1);
  expect(mover.transform.x).toBe(140);
  lab.dispose();
});

test('matches Unity lifecycle: destroy fires onDisable+onDestroy once, setActive/setEnabled toggle callbacks and gate onUpdate', () => {
  const { lab, canvas } = fixture();
  const calls = [];
  class Probe extends lab.Component {
    onCreate() { calls.push('create'); }
    onUpdate() { calls.push('update'); }
    onEnable() { calls.push('enable'); }
    onDisable() { calls.push('disable'); }
    onDestroy() { calls.push('destroy'); }
  }
  class Scene extends lab.Game { onCreate() { this.createObject('Probe').addComponent(new Probe()); } }
  lab.run(Scene, { canvas });
  const game = lab.current;
  game.step(0);
  expect(calls.filter(c => c === 'create')).toHaveLength(1);
  calls.length = 0; game.step(0.1);
  expect(calls.filter(c => c === 'update')).toHaveLength(1);
  const obj = game.find('Probe'), probe = obj.getComponent(Probe);
  obj.setActive(false);
  expect(calls.filter(c => c === 'disable')).toHaveLength(1);
  calls.length = 0; game.step(0.1);
  expect(calls).not.toContain('update');
  obj.setActive(true);
  expect(calls).toContain('enable');
  calls.length = 0; game.step(0.1);
  expect(calls).toContain('update');
  calls.length = 0; probe.setEnabled(false);
  expect(calls).toContain('disable');
  game.step(0.1);
  expect(calls).not.toContain('update');
  probe.setEnabled(true);
  expect(calls).toContain('enable');
  calls.length = 0; obj.destroy(); game.step(0);
  expect(calls.filter(c => c === 'disable')).toHaveLength(1);
  expect(calls.filter(c => c === 'destroy')).toHaveLength(1);
  game.step(0.1);
  expect(calls.filter(c => c === 'destroy')).toHaveLength(1);
  lab.dispose();
});

test('SpriteAnimator cycles frames by fps and stops on the last frame when loop is off', () => {
  const { lab, canvas } = fixture();
  class Scene extends lab.Game {
    onCreate() {
      const o = this.createObject('Slime');
      o.addComponent(new lab.Sprite('slime'));
      this.anim = o.addComponent(new lab.SpriteAnimator(['slime', 'slime-blue', 'slime-red'], 10));
    }
  }
  lab.run(Scene, { canvas });
  const game = lab.current;
  game.step(0);
  const sprite = game.find('Slime').getComponent(lab.Sprite);
  game.step(0.11);
  expect(sprite.texture).toBe('slime-blue');
  game.step(0.1);
  expect(sprite.texture).toBe('slime-red');
  game.step(0.1);
  expect(sprite.texture).toBe('slime');
  const anim = game.find('Slime').getComponent(lab.SpriteAnimator);
  anim.loop = false; anim.play(['slime', 'ghost'], 10);
  for (let i = 0; i < 5; i++) game.step(0.1);
  expect(sprite.texture).toBe('ghost');
  expect(anim.playing).toBe(false);
  lab.dispose();
});

test('TileMap setTile/getTile/tileAt and generate fill cells deterministically from a seed', () => {
  const { lab, canvas } = fixture();
  class Scene extends lab.Game {
    onCreate() { this.map = this.createObject('Ground').addComponent(new lab.TileMap('grass', 32)); }
  }
  lab.run(Scene, { canvas });
  const map = lab.current.find('Ground').getComponent(lab.TileMap);
  expect(map.tileAt(0, 0)).toBeNull();
  map.setTile(2, 3, 'sand');
  expect(map.getTile(2, 3)).toBe('sand');
  expect(map.tileAt(2 * 32 + 16, 3 * 32 + 16)).toBe('sand');
  expect(map.tileAt(0, 0)).toBeNull();
  map.generate(20, 15, 42, 'grass', 'sand', 'stone');
  const first = map.getTile(0, 0);
  map.cells.clear();
  map.generate(20, 15, 42, 'grass', 'sand', 'stone');
  expect(map.getTile(0, 0)).toBe(first);
  const kinds = new Set([...map.cells.values()]);
  expect(kinds.size).toBeGreaterThan(1);
  expect(map.tileAt(100, 100)).not.toBeNull();
  lab.dispose();
});

test('Screen exposes logical viewport dimensions that track resize', () => {
  const { lab, canvas } = fixture();
  expect(lab.Screen.width).toBe(640);
  expect(lab.Screen.height).toBe(480);
  class Scene extends lab.Game {}
  lab.run(Scene, { canvas });
  expect(lab.Screen.width).toBe(lab.current.getViewportWidth());
  expect(lab.Screen.height).toBe(lab.current.getViewportHeight());
  lab.current.canvas.resize(800, 450, 1);
  expect(lab.Screen.width).toBe(800);
  expect(lab.Screen.height).toBe(450);
  expect(lab.Screen.width).toBe(lab.current.getViewportWidth());
  lab.dispose();
});

test('camera tracks only followX when followY is off and shake keeps transform', () => {
  const { lab, canvas } = fixture();
  class Move extends lab.Component { onUpdate(delta) { this.transform.x += 100 * delta; this.transform.y += 50 * delta; } }
  class Scene extends lab.Game {
    onCreate() {
      const player = this.createObject('Player'); player.setPosition(400, 300);
      player.addComponent(new Move());
      const cameraObject = this.createObject('Camera').setPosition(400, 180);
      this.camera = cameraObject.addComponent(new lab.Camera2D());
      this.camera.follow(player); this.camera.followY = false;
    }
  }
  lab.run(Scene, { canvas });
  for (let i = 0; i < 10; i++) lab.current.step(0.1);
  const cameraObject = lab.current.find('Camera');
  expect(cameraObject.transform.x).toBe(500);
  expect(cameraObject.transform.y).toBe(180);
  lab.current.camera.shake(6, 0.2); lab.current.step(0.05);
  expect(cameraObject.transform.x).toBe(lab.current.find('Player').transform.x);
  expect(cameraObject.transform.y).toBe(180);
  lab.dispose();
});

test('tag queries, direction and radial arrows work without enemy colliders', () => {
  const { lab, canvas } = fixture();
  lab.run(class extends lab.Game {}, {canvas});
  const game = lab.current;
  const hero = game.createObject('Hero').setPosition(100,100).addTag('enemy');
  expect(hero.nearest('enemy', 5)).toBeNull();
  const a = game.createObject().setPosition(103,104).addTag('enemy');
  const b = game.createObject().setPosition(97,96).addTag('enemy');
  game.createObject().setPosition(100,100).addTag('enemy').setActive(false);
  a.removeTag('enemy'); a.addTag('enemy');
  expect(hero.nearby('enemy',5)).toEqual([b,a]);
  expect(hero.nearest('enemy',5)).toBe(a);
  expect(hero.nearest('enemy',5,o => o !== a)).toBe(b);
  expect(hero.directionTo(a)).toMatchObject({x:.6,y:.8});
  expect(hero.directionTo(hero).length()).toBe(0);
  expect(() => hero.shootRadial(129)).toThrow();
  expect(() => hero.shootRadial(4,{texture:'missing'})).toThrow();
  expect(game.objects).toHaveLength(4);
  const shots = hero.shootRadial(4);
  expect(shots.map(o=>[Math.round(o.transform.x),Math.round(o.transform.y)])).toEqual([[120,100],[100,120],[80,100],[100,80]]);
  expect(shots.every(o=>o.getComponent(lab.Projectile2D).owner===hero)).toBe(true);
  game.step(.05);
  expect(shots[0].transform.x).toBeGreaterThan(120);
  lab.dispose();
});

test.each([30,60,120])('navigation avoids walls, stops and replans at %i fps', fps => {
  const {lab,canvas} = fixture();
  lab.run(class extends lab.Game {},{canvas});
  const map = new lab.TileMap('grass',32).generate(3,2,0,'grass');
  map.setTile(1,0,'stone');
  const hero = lab.current.createObject().setPosition(16,16);
  const nav = hero.addComponent(new lab.Pathfinder2D(map,['stone']));
  expect(nav.findPath(16,16,80,16)).toHaveLength(5);
  expect(nav.findPath(16,16,16,16)).toHaveLength(1);
  expect(nav.findPath(16,16,48,16)).toEqual([]);
  expect(nav.findPath(16,16,-1,16)).toEqual([]);
  expect(()=>nav.moveTo(80,16)).toThrow();
  hero.addComponent(new lab.CircleCollider2D(4));
  hero.addComponent(new lab.CharacterController2D());
  expect(nav.moveTo(80,16,96)).toBe(true);
  for(let i=0;i<fps*2;i++) lab.current.step(1/fps);
  expect(hero.transform.x).toBeCloseTo(80);
  expect(hero.transform.y).toBeCloseTo(16);
  expect(nav.goal).toBeNull();
  nav.moveTo(16,16);
  map.setTile(1,1,'stone');
  lab.current.step(.1);
  expect(nav.goal).toBeNull();
  expect(hero.transform.x).toBeCloseTo(80);
  lab.dispose();
});
