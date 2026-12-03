import {createGameLab} from './gameRuntime.js';
test('nine-patch panel renders with preserved border and floating text expires during pause',()=>{
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>new Proxy({}, {get:()=>()=>{}}));
 const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});
 try{class Scene extends lab.Game{onCreate(){this.panel=this.createObject('Panel').setPosition(320,200).addComponent(new lab.NinePatch(300,120));this.createObject('Label').setPosition(320,200).addComponent(new lab.TextRenderer('Title')).space='screen';this.popup=this.createObject('Popup').setPosition(100,100);this.popup.addComponent(new lab.FloatingText('+25 XP',.5,40));}}
 lab.run(Scene,{canvas:document.createElement('canvas')});const g=lab.current;
 expect(lab.snapshot().commands.some(c=>c.op==='ninepatch'&&c.width===300)).toBe(true);
 const commands=lab.snapshot().commands;expect(commands.findIndex(c=>c.op==='ninepatch')).toBeLessThan(commands.findIndex(c=>c.op==='text'&&c.text==='Title'));
 g.pause();g.step(.1);expect(g.popup.transform.y).toBeCloseTo(92);for(let n=0;n<6;n++)g.step(.1);expect(g.popup.destroyed).toBe(true);
 expect(()=>new lab.FloatingText('bad',0,40)).toThrow();
 }finally{lab.dispose();vi.restoreAllMocks();}
});
test('only the visually topmost overlapping button receives a click',()=>{
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>new Proxy({}, {get:()=>()=>{}}));
 const lab=createGameLab({window,document,requestAnimationFrame:()=>1,cancelAnimationFrame(){},skipAssetLoading:true});let lower=0,upper=0;
 try{class Scene extends lab.Game{onCreate(){const a=this.createObject('Lower').setPosition(200,150).addComponent(new lab.Button());a.onClick=()=>lower++;const b=this.createObject('Upper').setPosition(200,150).addComponent(new lab.Button());b.order=5;b.onClick=()=>upper++;}}
 lab.run(Scene,{canvas:document.createElement('canvas')});const g=lab.current;g.input.setPointer(200,150);g.input.setMouseButton(0,true);g.step(.01);g.input.setMouseButton(0,false);g.step(.01);expect(upper).toBe(1);expect(lower).toBe(0);
 }finally{lab.dispose();vi.restoreAllMocks();}
});
