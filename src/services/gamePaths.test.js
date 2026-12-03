import {createGameLab} from './gameRuntime.js';
function boot(){vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>new Proxy({}, {get:()=>()=>{}}));const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});class Scene extends lab.Game{}lab.run(Scene,{canvas:document.createElement('canvas')});return lab;}
afterEach(()=>vi.restoreAllMocks());
test('paths clamp endpoints, copy inputs and return normalized tangents',()=>{
 const lab=boot();try{const input=[{x:0,y:0},{x:100,y:0},{x:100,y:100}],p=lab.SplinePath.polyline(input);input[1].x=500;expect(p.getPoint(-2).x).toBe(0);expect(p.getPoint(2).y).toBe(100);expect(p.getTangent(.2).length()).toBeCloseTo(1);expect(p.getLength()).toBeCloseTo(200);expect(p.getPointAtDistance(50).x).toBeCloseTo(50);}finally{lab.dispose();}
});
test('Bezier follower advances at constant path distance independent of frame rate',()=>{
 const simulate=steps=>{const lab=boot();try{const p=lab.SplinePath.cubic({x:0,y:0},{x:0,y:100},{x:100,y:100},{x:100,y:0}),o=lab.current.createObject('Follower'),f=o.addComponent(new lab.PathFollower(p,p.getLength()));for(let n=0;n<steps;n++)lab.current.step(1/steps);return{o,f};}finally{lab.dispose();}};
 const a=simulate(30),b=simulate(60);expect(a.f.distance).toBeCloseTo(b.f.distance,6);expect(a.o.transform.x).toBeCloseTo(b.o.transform.x,3);expect(a.o.transform.y).toBeCloseTo(b.o.transform.y,3);expect(a.f.playing).toBe(false);
});
test('loop and ping-pong handle large deltas without iterative stepping',()=>{
 const lab=boot();try{const p=lab.SplinePath.polyline([{x:0,y:0},{x:10,y:0}]),loop=lab.current.createObject('Loop').addComponent(new lab.PathFollower(p,1)),ping=lab.current.createObject('Ping').addComponent(new lab.PathFollower(p,1));loop.mode='loop';ping.mode='ping-pong';loop.onUpdate(25);ping.onUpdate(25);expect(loop.distance).toBeCloseTo(5);expect(ping.distance).toBeCloseTo(5);ping.onUpdate(6);expect(ping.distance).toBeCloseTo(9);}finally{lab.dispose();}
});
test('circle and degenerate paths stay finite and invalid inputs are rejected',()=>{
 const lab=boot();try{const circle=lab.SplinePath.circle(10,20,5);expect(circle.getPointAtDistance(circle.getLength()).x).toBeCloseTo(15);const p=lab.SplinePath.polyline([{x:2,y:3},{x:2,y:3}]);expect(p.getLength()).toBe(0);expect(p.getPointAtDistance(999).x).toBe(2);const o=lab.current.createObject('Zero').addComponent(new lab.PathFollower(p));lab.current.step(.1);expect(o.transform.x).toBe(2);expect(o.getComponent(lab.PathFollower).playing).toBe(false);expect(()=>lab.SplinePath.polyline([{x:0,y:0}])).toThrow();expect(()=>lab.SplinePath.quadratic({x:Infinity,y:0},{x:0,y:0},{x:0,y:0})).toThrow();expect(()=>new lab.PathFollower(circle,-1)).toThrow();}finally{lab.dispose();}
});
