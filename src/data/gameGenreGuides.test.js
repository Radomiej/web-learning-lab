import { createGameLab } from '../services/gameRuntime.js';
import { gameGenreGuides } from './gameGenreGuides.js';

function fixture() {
  const context = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = document.createElement('canvas');
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
  document.body.append(canvas);
  const lab = createGameLab({ window, document, requestAnimationFrame: () => 42, cancelAnimationFrame: () => {}, skipAssetLoading: true });
  return { lab, canvas };
}
afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks(); });

test('survival guide spawns a visible enemy that actually approaches the player', () => {
  const { lab, canvas } = fixture();
  const code = gameGenreGuides.find(guide => guide.id === 'survival').steps[1].code;
  const Round = new Function('GameLab', `return class Round extends GameLab.Component { ${code} }`)(lab);
  class Scene extends lab.Game {
    onCreate() {
      const player = this.createObject('Player'); player.setPosition(320, 240);
      this.createObject('Round').addComponent(new Round(player));
    }
  }
  try {
    lab.run(Scene, { canvas });
    lab.current.step(0.1); lab.current.step(0.1);
    const enemy = lab.current.find('Enemy');
    expect(enemy.getComponent(lab.Sprite)).toBeTruthy();
    expect(enemy.transform.x).toBeGreaterThan(20);
  } finally { lab.dispose(); }
});

test('guide animation plays the existing effect once and stops on explosion', () => {
  const { lab, canvas } = fixture();
  const code = gameGenreGuides.find(guide => guide.id === 'survival').steps[3].code;
  const Scene = new Function('GameLab', `return class Scene extends GameLab.Game { onCreate() { ${code} } }`)(lab);
  try {
    lab.run(Scene, { canvas });
    for (let frame = 0; frame < 5; frame++) lab.current.step(0.1);
    const effect = lab.current.find('Effect');
    expect(effect.getComponent(lab.Sprite).texture).toBe('explosion');
    expect(effect.getComponent(lab.SpriteAnimator).playing).toBe(false);
  } finally { lab.dispose(); }
});
