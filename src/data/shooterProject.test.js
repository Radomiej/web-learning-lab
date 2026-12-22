import {createGameLab} from '../services/gameRuntime.js';
import {compileModules} from '../services/moduleCompiler.js';
import {serializeGameProject,parseGameProject} from '../services/gameProjectTransfer.js';
import {shooterProject} from './shooterProject.js';
import {arenaGuide} from './gameGenreGuides.js';

function setup() {
  const canvas = document.createElement('canvas');
  canvas.id = 'game';
  document.body.append(canvas);
  const context = new Proxy({}, {get:(target,key)=>target[key] ?? (()=>{})});
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(context);
  const lab=createGameLab({window,document,skipAssetLoading:true,requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
  const project=parseGameProject(serializeGameProject(shooterProject));
  const result=compileModules(project.files,'game.js');
  expect(result.errors).toEqual([]);
  new Function('GameLab',result.code)(lab);
  return lab;
}
afterEach(()=>{document.body.replaceChildren(); vi.restoreAllMocks();});

test('each step displays a fragment of the actual student file',()=>{
  const clean=s=>s.split('\n').map(l=>l.trim()).join('\n');
  expect(arenaGuide.steps).toHaveLength(7);
  for(const step of arenaGuide.steps) expect(clean(shooterProject.files[step.file])).toContain(clean(step.code));
});

test('spawn stays outside all edges for a moving camera and different screen sizes',()=>{
  const lab=setup();
  try {
    const game=lab.current, camera=game.find('Camera').getComponent(lab.Camera2D);
    const enemy=game.find('Enemy');
    const first=camera.worldToScreen(enemy.transform);
    expect(first.x<0||first.y<0||first.x>lab.Screen.width||first.y>lab.Screen.height).toBe(true);
    game.player.setPosition(-825,730);
    camera.offsetX=37;
    expect(()=>camera.randomOutside(0)).toThrow(/margines/);
    for(const width of [390,640,1100]){
      game.canvas.resize(width,410);
      const sides=new Set();
      for(let i=0;i<80;i++){
        const {x,y}=camera.worldToScreen(camera.randomOutside(40));
        if(x===-40)sides.add('left');
        else if(x===width+40)sides.add('right');
        else if(y===-40)sides.add('top');
        else if(y===450)sides.add('bottom');
        else throw Error('Enemy inside viewport');
      }
      expect(sides.size).toBe(4);
    }
  } finally { lab.dispose(); }
});

test('first matching rule wins, ignores inactive or disabled targets and stops without a target',()=>{
  const lab=setup();
  try {
    const game=lab.current,enemy=game.find('Enemy'),brain=enemy.getComponent(lab.Brain2D);
    const body=enemy.getComponent(lab.CharacterController2D);
    for(const [x,y,action] of [[374,252,'ESCAPE'],[375,252,'STOP'],[470,180,'STOP'],[471,180,'CHASE']]){
      enemy.setPosition(x,y);game.step(0);
      expect(brain.getAction()).toBe(action);
      expect(Math.sign(body.velocity.x)).toBe({ESCAPE:1,STOP:0,CHASE:-1}[action]);
    }
    const decoy=game.createObject('Decoy').setPosition(510,180);
    const hit=decoy.addComponent(new lab.CircleCollider2D(8));
    hit.layer=lab.Layers.PLAYER; game.step(0);
    expect(brain.target).toBe(decoy);
    hit.enabled=false;game.step(0);
    expect(brain.target).toBe(game.player);
    decoy.destroy();game.player.setActive(false);game.step(0);
    expect(brain.target).toBeNull();
    expect(body.velocity.x).toBe(0);
    expect(()=>brain.ifNear(lab.Layers.PLAYER,25)).toThrow(/otherwise/);
    expect(()=>new lab.Brain2D().then(lab.BrainAction.CHASE)).toThrow(/ifNear/);
    expect(()=>new lab.Brain2D().ifNear(lab.Layers.PLAYER,10).onUpdate()).toThrow(/then/);
  } finally {lab.dispose();}
});

test('both teams shoot, friendly fire is filtered, score, HP and restart work',()=>{
  const lab=setup();
  try {
    const game=lab.current, player=game.player, enemy=game.find('Enemy');
    const component=(o,name)=>o.components.find(c=>c.constructor.name===name);
    const tick=n=>{for(let i=0;i<n;i++)game.step(.1);};
    component(player,'Spawner').enabled=false;
    game.input.setKey('w',true);tick(1);game.input.setKey('w',false);
    game.input.setKey('Space',true);game.step(.01);game.input.setKey('Space',false);
    const bullet=()=>game.find('Bullet').getComponent(lab.Projectile2D);
    expect(bullet().owner).toBe(player);
    expect(bullet().direction.y).toBe(-1);
    enemy.setPosition(320,45);tick(5);
    expect(component(enemy,'Health').hp).toBe(1);
    expect(game.find('Damage')).toBeTruthy();
    component(enemy,'EnemyGun').cooldown=0;game.step(.01);
    expect(bullet().owner).toBe(enemy);
    expect(bullet().direction.y).toBe(1);
    const ally=game.createObject('Ally').setPosition(320,95);
    ally.addComponent(new lab.CircleCollider2D(10)).layer=lab.Layers.ENEMY;
    tick(10);expect(component(player,'Health').hp).toBe(7);
    ally.destroy();
    game.input.setKey('Space',true);tick(1);game.input.setKey('Space',false);tick(5);
    expect(game.score).toBe(1);expect(enemy.destroyed).toBe(true);
    component(player,'Spawner').enabled=true;
    component(player,'Health').hp=1;
    tick(90);expect(player.destroyed).toBe(true);
    game.input.setKey('r',true);tick(2);
    expect(game.player).not.toBe(player);
    expect(game.score).toBe(0);expect(game.findAll('Camera')).toHaveLength(1);
  } finally { lab.dispose(); }
});
