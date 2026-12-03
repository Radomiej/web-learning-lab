// Serialized into the browser runtime. Keep this factory self-contained.
export function createEffects({Component,ShapeRenderer}) {
  const positive=(n,label)=>{if(!Number.isFinite(n)||n<=0)throw new Error(label+' musi być dodatnie');return n;};
  const hexColor=/^#[\da-f]{6}$/i;
  const alpha=(color,a)=>{if(!hexColor.test(color))throw new Error('Kolor efektu: #RRGGBB');return color+Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');};
  const line=(canvas,x1,y1,x2,y2,width,color)=>{const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);if(length>1e-9)canvas.drawRect((x1+x2)/2,(y1+y2)/2,length,width,color,Math.atan2(dy,dx));};
  class EffectRenderer2D extends ShapeRenderer {
    constructor(){super(0,0,'#ffb347');this.order=10;}
    drawEffect(){}
  }
  class DestroyAfter extends Component {
    constructor(seconds){super();this.remaining=positive(seconds,'Czas życia');}
    onUpdate(dt){this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0)this.gameObject.destroy();}
  }
  class ParticleEmitter2D extends EffectRenderer2D {
    constructor(){super();this.rate=30;this.lifetime=.8;this.speed=45;this.direction=-Math.PI/2;this.spread=.9;this.gravity=-10;this.size=4;this.maxParticles=128;this.emitting=true;this.accumulator=0;this.state=1;this.particles=Array.from({length:256},()=>({life:0,max:1,x:0,y:0,vx:0,vy:0,size:1}));}
    static embers(){const e=new ParticleEmitter2D();e.rate=22;e.lifetime=1.2;e.speed=48;e.spread=1.1;e.gravity=-12;e.size=3;e.color='#ffad42';return e;}
    static flame(){const e=new ParticleEmitter2D();e.rate=85;e.lifetime=.6;e.speed=65;e.spread=.55;e.gravity=-25;e.size=8;e.color='#ff6828';return e;}
    setSeed(seed){if(!Number.isInteger(seed))throw new Error('Seed musi być całkowity');this.state=seed|0||1;return this;}
    random(){let x=this.state;x^=x<<13;x^=x>>>17;x^=x<<5;this.state=x;return (x>>>0)/4294967296;}
    validate(){if(!Number.isInteger(this.maxParticles)||this.maxParticles<1||this.maxParticles>256||!Number.isFinite(this.rate)||this.rate<0||this.rate>4096||![this.direction,this.spread,this.gravity,this.speed].every(Number.isFinite)||this.spread<0||this.speed<0)throw new Error('Niepoprawny emiter lub limit');positive(this.lifetime,'Czas cząstki');positive(this.size,'Rozmiar');}
    stop(){this.emitting=false;this.accumulator=0;}
    getParticleCount(){let count=0;for(const p of this.particles)if(p.life>0)count++;return count;}
    advance(p,dt){p.x+=p.vx*dt;p.y+=p.vy*dt+.5*this.gravity*dt*dt;p.vy+=this.gravity*dt;p.life=Math.max(0,p.life-dt);}
    spawn(age=0){if(!this.gameObject)throw new Error('Najpierw dodaj emiter do obiektu');if(this.getParticleCount()>=this.maxParticles)return;const p=this.particles.find(p=>p.life<=0);if(!p)return;const angle=this.direction+(this.random()-.5)*this.spread,speed=this.speed*(.6+.8*this.random());p.x=this.transform.x;p.y=this.transform.y;p.vx=Math.cos(angle)*speed;p.vy=Math.sin(angle)*speed;p.max=this.lifetime*(.8+.4*this.random());p.life=p.max;p.size=this.size*(.6+.8*this.random());if(age>0)this.advance(p,age);}
    burst(count){this.validate();if(!Number.isInteger(count)||count<0)throw new Error('Liczba cząstek musi być nieujemną liczbą całkowitą');for(let i=0,n=Math.min(count,256);i<n;i++)this.spawn();}
    onUpdate(dt){this.validate();for(const p of this.particles)if(p.life>0)this.advance(p,dt);if(!this.emitting||this.rate===0)return;const total=this.accumulator+this.rate*dt,count=Math.floor(total+1e-9);this.accumulator=Math.max(0,total-count);for(let n=0;n<Math.min(count,256);n++)this.spawn(Math.max(0,(total-n-1)/this.rate));}
    drawEffect(canvas,x,y){const ox=x-this.transform.x,oy=y-this.transform.y;for(const p of this.particles)if(p.life>0){const t=p.life/p.max;canvas.drawCircle(p.x+ox,p.y+oy,p.size*(.25+.75*t),alpha(this.color,.75*t));canvas.drawCircle(p.x+ox,p.y+oy,p.size*.35*t,alpha('#fff4c4',t));}}
  }
  class Lightning2D extends EffectRenderer2D {
    constructor(points,seconds=.25){super();this.duration=positive(seconds,'Czas błyskawicy');this.remaining=this.duration;this.jitter=12;this.thickness=3;this.seed=1;this.color='#69cfff';this.points=[];this.segments=[];this.setPoints(points);}
    setPoints(points){if(!Array.isArray(points)||points.length<2||points.length>16||points.some(p=>!p||![p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e7)))throw new Error('Błyskawica wymaga 2–16 punktów świata');this.points=points.map(p=>({x:p.x,y:p.y}));if(this.created)this.build();return this;}
    getPoints(){return this.points.map(p=>({...p}));}
    onCreate(){this.build();}
    build(){if(!Number.isFinite(this.jitter)||this.jitter<0||!Number.isInteger(this.seed))throw new Error('Niepoprawny jitter lub seed');let state=this.seed|0||1;const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};this.segments=[];for(let i=1;i<this.points.length;i++){const a=this.points[i-1],b=this.points[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<=1e-9)continue;const steps=Math.min(24,Math.max(1,Math.ceil(d/18)));let prev=a;for(let n=1;n<=steps;n++){const t=n/steps,j=n===steps?0:(random()*2-1)*this.jitter*Math.sin(Math.PI*t),next=n===steps?b:{x:a.x+dx*t-dy/d*j,y:a.y+dy*t+dx/d*j};this.segments.push({a:prev,b:next});prev=next;}}}
    onUpdate(dt){this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0)this.gameObject.removeComponent(this);}
    drawEffect(canvas,x,y){positive(this.thickness,'Grubość');const ox=x-this.transform.x,oy=y-this.transform.y,t=this.remaining/this.duration;for(const s of this.segments)line(canvas,s.a.x+ox,s.a.y+oy,s.b.x+ox,s.b.y+oy,this.thickness*3,alpha(this.color,.22*t));for(const s of this.segments)line(canvas,s.a.x+ox,s.a.y+oy,s.b.x+ox,s.b.y+oy,this.thickness,alpha('#edfbff',t));}
  }
  class HitSlash2D extends EffectRenderer2D {
    constructor(dx=1,dy=0,radius=45,seconds=.22){super();if(![dx,dy].every(Number.isFinite))throw new Error('Niepoprawny kierunek');this.angle=dx===0&&dy===0?0:Math.atan2(dy,dx);this.radius=positive(radius,'Promień');this.duration=positive(seconds,'Czas cięcia');this.remaining=this.duration;this.arc=2.2;this.thickness=7;this.color='#ffe2a0';}
    onUpdate(dt){this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0)this.gameObject.removeComponent(this);}
    drawEffect(canvas,x,y){positive(this.radius,'Promień');positive(this.thickness,'Grubość');if(!Number.isFinite(this.arc)||this.arc<=0||this.arc>Math.PI*2)throw new Error('Łuk musi być w zakresie (0,2PI]');const t=1-this.remaining/this.duration,r=this.radius*(.8+.2*t),start=this.angle-this.arc/2,end=start+this.arc*Math.min(1,t*4);for(let i=0;i<18;i++){const a=start+(end-start)*i/18,b=start+(end-start)*(i+1)/18,w=this.thickness*(.15+.85*Math.sin(Math.PI*(i+.5)/18));line(canvas,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,w,alpha(this.color,1-t));}}
  }
  return {EffectRenderer2D,ParticleEmitter2D,Lightning2D,HitSlash2D,DestroyAfter};
}
