import {createGameLab} from './gameRuntime.js';

afterEach(()=>{document.body.replaceChildren();vi.restoreAllMocks();});
function fixture(){
 const canvas=document.createElement('canvas');document.body.append(canvas);
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(new Proxy({},{get:()=>()=>{}}));
 return createGameLab({window,document,skipAssetLoading:true,requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
}
test('controllers fail at startup without a collider, even with an overridden onCreate',()=>{
 const lab=fixture();try{for(const Type of [lab.CharacterController2D,lab.TopDownCharacterController2D,lab.PlatformerCharacterController2D,class Custom extends lab.CharacterController2D{onCreate(){}}]){
  const game=new lab.Game();game.createObject('Enemy').addComponent(new Type());
  expect(()=>game.start()).toThrow(/Enemy.*Collider2D/);
 }}finally{lab.dispose();}
});
test('collider order is flexible, removal fails instead of silently stopping movement',()=>{
 const lab=fixture();try{const game=new lab.Game();game.canvas=new lab.Canvas(document.querySelector('canvas'));const object=game.createObject('Hero');const motion=object.addComponent(new lab.CharacterController2D());const body=object.addComponent(new lab.CircleCollider2D(10));game.start();motion.move(1,0);object.removeComponent(body);expect(()=>motion.move(1,0)).toThrow(/Hero.*Collider2D/);expect(()=>game.step(.01)).toThrow(/Hero.*Collider2D/);}finally{lab.dispose();}
});
