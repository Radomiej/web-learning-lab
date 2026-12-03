export const skillRecipes = [
  {id:'dash', title:'Dash — krótki unik', text:'Dash to Twoja klasa sterowania. Zapisuje kierunek, czas uniku i czas odnowienia. Zastępuje PlayerControls: dwa komponenty nie powinny jednocześnie wydawać rozkazów ruchu. Gracz potrzebuje collidera oraz CharacterController2D. Dodaj mu new Dash().', effect:'WASD porusza graczem. Spacja daje 0,15 s szybkiego ruchu w ostatnim kierunku; następny unik po 2 s. Collider nadal zatrzymuje gracza na ścianach.',
    javascript:`class Dash extends GameLab.Component {
  constructor(){super();this.cooldown=0;this.remaining=0;this.dx=1;this.dy=0;}
  onUpdate(dt){
    const input=this.game.input;
    const move=this.requireComponent(GameLab.CharacterController2D);
    this.cooldown=Math.max(0,this.cooldown-dt);
    const x=(input.isKeyDown('d')?1:0)-(input.isKeyDown('a')?1:0);
    const y=(input.isKeyDown('s')?1:0)-(input.isKeyDown('w')?1:0);
    if(this.remaining<=0 && (x||y)){this.dx=x;this.dy=y;}
    if(input.isKeyPressed('Space') && this.cooldown===0){
      this.remaining=.15;this.cooldown=2;
    }
    if(this.remaining>0){
      move.move(this.dx,this.dy,420);
      this.remaining=Math.max(0,this.remaining-dt);
    }else move.move(x,y,140);
  }
}`,
    java:`public class Dash extends Component {
    double cooldown, remaining, dx = 1, dy;
    @Override public void onUpdate(double dt) {
        CharacterController2D move = requireComponent(CharacterController2D.class);
        cooldown = Math.max(0, cooldown - dt);
        double x = (getGame().input.isKeyDown(Keys.D) ? 1 : 0)
                 - (getGame().input.isKeyDown(Keys.A) ? 1 : 0);
        double y = (getGame().input.isKeyDown(Keys.S) ? 1 : 0)
                 - (getGame().input.isKeyDown(Keys.W) ? 1 : 0);
        if (remaining <= 0 && (x != 0 || y != 0)) { dx = x; dy = y; }
        if (getGame().input.isKeyPressed(Keys.SPACE) && cooldown == 0) {
            remaining = .15; cooldown = 2;
        }
        if (remaining > 0) {
            move.move(dx, dy, 420);
            remaining = Math.max(0, remaining - dt);
        } else move.move(x, y, 140);
    }
}`},
  {id:'chain', title:'Chain lightning — błyskawica między celami', text:'ChainLightning jest Twoim komponentem. Wróg ma tag enemy oraz Twoją klasę Health z metodą damage(amount). Lightning2D tylko rysuje połączenia; obrażenia wywołujemy jawnie. Dodaj new ChainLightning() graczowi. Każdy skok wybiera najbliższy, jeszcze nietrafiony cel w promieniu 180 px od poprzedniego.', effect:'Q trafia maksymalnie trzech różnych wrogów po 2 HP. Brak celu nie zużywa skilla. Odnowienie trwa 4 s; obiekt efektu znika po 0,3 s.',
    javascript:`class ChainLightning extends GameLab.Component {
  constructor(){super();this.cooldown=0;}
  onUpdate(dt){
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(!this.game.input.isKeyPressed('q') || this.cooldown>0)return;
    const hit=[],points=[new GameLab.Vector2(this.transform.x,this.transform.y)];
    let x=this.transform.x,y=this.transform.y;
    for(let n=0;n<3;n++){
      const target=this.game.query().tagged('enemy').with(Health).activeOnly().all()
        .filter(o=>!hit.includes(o) && Math.hypot(o.transform.x-x,o.transform.y-y)<=180)
        .sort((a,b)=>Math.hypot(a.transform.x-x,a.transform.y-y)-Math.hypot(b.transform.x-x,b.transform.y-y))[0];
      if(!target)break;
      hit.push(target);x=target.transform.x;y=target.transform.y;
      points.push(new GameLab.Vector2(x,y));
    }
    if(!hit.length)return;
    this.cooldown=4;
    for(const target of hit)target.requireComponent(Health).damage(2);
    const effect=this.game.createObject('Lightning');
    effect.addComponent(new GameLab.Lightning2D(points,.25));
    effect.addComponent(new GameLab.DestroyAfter(.3));
  }
}`,
    java:`public class ChainLightning extends Component {
    double cooldown;
    @Override public void onUpdate(double dt) {
        cooldown = Math.max(0, cooldown - dt);
        if (!getGame().input.isKeyPressed("q") || cooldown > 0) return;
        java.util.List<GameObject> hit = new java.util.ArrayList<>();
        java.util.List<Vector2> points = new java.util.ArrayList<>();
        double x = transform.x, y = transform.y;
        points.add(new Vector2(x, y));
        for (int n = 0; n < 3; n++) {
            GameObject target = null;
            double nearest = 180;
            for (GameObject enemy : getGame().getObjectsWithTag("enemy")) {
                if (!enemy.active || enemy.destroyed || hit.contains(enemy)
                    || !enemy.hasComponent(Health.class)) continue;
                double distance = Math.hypot(enemy.transform.x - x, enemy.transform.y - y);
                if (distance <= nearest) { nearest = distance; target = enemy; }
            }
            if (target == null) break;
            hit.add(target); x = target.transform.x; y = target.transform.y;
            points.add(new Vector2(x, y));
        }
        if (hit.isEmpty()) return;
        cooldown = 4;
        for (GameObject target : hit) target.requireComponent(Health.class).damage(2);
        GameObject effect = getGame().createObject("Lightning");
        effect.addComponent(new Lightning2D(points.toArray(new Vector2[0]), .25));
        effect.addComponent(new DestroyAfter(.3));
    }
}`},
  {id:'campfire', title:'Ognisko — płomień i żar', text:'Wklej do onCreate swojej gry. ParticleEmitter2D jest wbudowany: jedna ograniczona pula rysuje wiele cząstek. Ognisko jest dekoracją; obrażenia wymagają osobnego triggera i timera. Żeby je zgasić, wywołaj flame.stop() i embers.stop(); istniejące cząstki wtedy wygasną.', effect:'Stałe ognisko w punkcie (240, 300). Cząstki unoszą się w górę; maksymalnie 96 płomieni i 32 iskry. Po usunięciu obiektu efekt przestaje istnieć.',
    javascript:`const fire=this.createObject('Campfire').setPosition(240,300);
fire.addComponent(new GameLab.ShapeRenderer(32,10,'#785033'));
const flame=fire.addComponent(GameLab.ParticleEmitter2D.flame());
flame.maxParticles=96;
const embers=fire.addComponent(GameLab.ParticleEmitter2D.embers());
embers.maxParticles=32;
embers.setSeed(7);`,
    java:`GameObject fire = createObject("Campfire").setPosition(240, 300);
fire.addComponent(new ShapeRenderer(32, 10, "#785033"));
ParticleEmitter2D flame = fire.addComponent(ParticleEmitter2D.flame());
flame.maxParticles = 96;
ParticleEmitter2D embers = fire.addComponent(ParticleEmitter2D.embers());
embers.maxParticles = 32;
embers.setSeed(7);`},
];
