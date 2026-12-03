import { createGameLab } from './gameRuntime.js';

test('custom layer bits and combined masks are safe and preserve existing constants', () => {
  const lab = createGameLab({ window, document, requestAnimationFrame: () => 1, cancelAnimationFrame() {}, skipAssetLoading: true });
  try {
    const L = lab.Layers;
    expect(L.NONE).toBe(0);
    expect(L.bit(6)).toBe(64);
    expect(L.bit(30)).toBe(1073741824);
    expect(L.combine()).toBe(0);
    expect(L.combine(L.PLAYER, L.WALL, L.PLAYER)).toBe(36);
    expect(L.combine(L.ALL, L.bit(30))).toBe(L.ALL);
    for (const bad of [-1, 31, 1.5, NaN, '6']) expect(() => L.bit(bad)).toThrow();
    for (const bad of [-1, 2147483648, 1.5, NaN, '4']) expect(() => L.combine(bad)).toThrow();
  } finally { lab.dispose(); }
});

test('object queries combine names, tags, layers, components and activity without stale results', () => {
 const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});
 try { const g=new lab.Game();class Marker extends lab.Component{}class Child extends Marker{}
  const a=g.createObject('Unit').addTag('unit').addTag('blue');a.addComponent(new Child());a.addComponent(new lab.Collider2D()).layer=lab.Layers.bit(7);
  const b=g.createObject('Unit').addTag('unit');b.addComponent(new Marker());b.setActive(false);
  const q=g.query().named('Unit').tagged('unit','blue').with(Marker).onLayers(lab.Layers.bit(7)).activeOnly();
  expect(q.all()).toEqual([a]);expect(q.first()).toBe(a);expect(g.findAll('Unit')).toEqual([a,b]);expect(g.getObjectsInLayer(lab.Layers.bit(7))).toEqual([a]);
  q.all().length=0;expect(q.first()).toBe(a);a.removeTag('blue');expect(q.first()).toBe(null);a.addTag('blue');a.name='Other';expect(q.first()).toBe(null);a.name='Unit';a.setActive(false);expect(q.first()).toBe(null);a.setActive(true);a.destroy();expect(q.first()).toBe(null);
  expect(()=>g.query().onLayers(-1)).toThrow();expect(()=>g.query().with(String)).toThrow();expect(()=>g.query().tagged('')).toThrow();
 }finally{lab.dispose();}
});

test('Orbit-style tag clauses support OR and NOT alongside existing AND filters',()=>{
 const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});
 try{const g=new lab.Game(),a=g.createObject('A').addTag('unit').addTag('blue'),b=g.createObject('B').addTag('unit').addTag('red'),c=g.createObject('C').addTag('red').addTag('dead');
 expect(g.query().anyTag('blue','red').withoutTag('dead').all()).toEqual([a,b]);expect(g.query().tagged('unit').anyTag('red').withoutTag('blue').all()).toEqual([b]);b.addTag('dead');expect(g.query().anyTag('blue','red').withoutTag('dead').all()).toEqual([a]);expect(()=>g.query().anyTag('')).toThrow();expect(g.query().withoutTag('dead').all()).not.toContain(c);
 }finally{lab.dispose();}
});

test('world pointer follows current camera and right click stays in the game', () => {
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>new Proxy({}, {get:()=>()=>{}}));
 const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});
 const canvas=document.createElement('canvas');canvas.getBoundingClientRect=()=>({left:0,top:0,width:640,height:480});
 try {class Scene extends lab.Game{onCreate(){this.cam=this.createObject('Camera').setPosition(820,540);this.cam.addComponent(new lab.Camera2D());}}
 lab.run(Scene,{canvas});const g=lab.current;expect(g.getPointerWorldPosition()).toBe(null);g.input.setPointer(20,30);expect(g.getPointerWorldPosition()).toMatchObject({x:520,y:330});g.cam.setPosition(920,640);expect(g.getPointerWorldPosition()).toMatchObject({x:620,y:430});const p=g.getPointerWorldPosition();p.x=0;expect(g.input.getPointerPosition().x).toBe(20);
 const event=new MouseEvent('contextmenu',{cancelable:true});canvas.dispatchEvent(event);expect(event.defaultPrevented).toBe(true);
 const key=new KeyboardEvent('keydown',{key:'Tab',cancelable:true});canvas.dispatchEvent(key);expect(key.defaultPrevented).toBe(true);
 }finally{lab.dispose();vi.restoreAllMocks();}
 const event=new MouseEvent('contextmenu',{cancelable:true});canvas.dispatchEvent(event);expect(event.defaultPrevented).toBe(false);
});

test('platformer grounding respects both masks and respawn can clear vertical motion', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({}, {get:()=>()=>{}}));
  const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});
  try {
    class Scene extends lab.Game {onCreate(){this.p=this.createObject('P').setPosition(200,200);this.p.addComponent(new lab.Collider2D(22,28));this.m=this.p.addComponent(new lab.PlatformerCharacterController2D());this.floor=this.createObject('F').setPosition(200,224).addComponent(new lab.Collider2D(100,20));this.floor.mask=0;}}
    const canvas=document.createElement('canvas');lab.run(Scene,{canvas});const g=lab.current;
    g.step(.001);expect(g.m.isGrounded()).toBe(false);
    g.floor.mask=lab.Layers.ALL;expect(g.m.isGrounded()).toBe(true);
    g.p.getComponent(lab.Collider2D).mask=0;expect(g.m.isGrounded()).toBe(false);
    g.m.verticalSpeed=500;g.m.velocity.y=500;g.m.resetVerticalMotion();expect(g.m.velocity.y).toBe(0);expect(g.m.verticalSpeed).toBe(0);
  }finally{lab.dispose();vi.restoreAllMocks();}
});
