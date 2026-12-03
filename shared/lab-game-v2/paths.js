// Serialized into the browser runtime. Keep this factory self-contained.
export function createPaths({Component, Vector2}) {
  const SAMPLES = 256;
  const coordinate = n => Number.isFinite(n) && Math.abs(n) <= 1e7;
  const point = p => {
    if (!p || !coordinate(p.x) || !coordinate(p.y)) throw new Error('Punkt ścieżki wymaga skończonych współrzędnych do 1e7.');
    return {x:p.x,y:p.y};
  };
  class SplinePath {
    constructor(evaluate, controls) {
      this.controls = controls.map(point);
      this._evaluate = evaluate;
      this._table = [];
      let length = 0, previous = this._evaluate(0);
      this._table.push({t:0,d:0});
      for (let i=1;i<=SAMPLES;i++) {
        const t=i/SAMPLES, p=this._evaluate(t);
        length += Math.hypot(p.x-previous.x,p.y-previous.y);
        this._table.push({t,d:length}); previous=p;
      }
      this.length=length;
    }
    static polyline(points) {
      if (!Array.isArray(points)||points.length<2||points.length>128) throw new Error('Łamana wymaga od 2 do 128 punktów.');
      const pts=points.map(point), lengths=[0]; let total=0;
      for(let i=1;i<pts.length;i++){total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);lengths.push(total);}
      const path = new SplinePath(t=>{if(!total)return {...pts[0]};const d=t*total;let i=1;while(i<lengths.length-1&&lengths[i]<d)i++;const span=lengths[i]-lengths[i-1],u=span?(d-lengths[i-1])/span:0;return{x:pts[i-1].x+(pts[i].x-pts[i-1].x)*u,y:pts[i-1].y+(pts[i].y-pts[i-1].y)*u};},pts);
      path._table = lengths.map((d,i)=>({t:total?d/total:i/(pts.length-1),d}));path.length=total;return path;
    }
    static quadratic(a,b,c) { const p=[a,b,c].map(point);return new SplinePath(t=>{const u=1-t;return{x:u*u*p[0].x+2*u*t*p[1].x+t*t*p[2].x,y:u*u*p[0].y+2*u*t*p[1].y+t*t*p[2].y};},p); }
    static cubic(a,b,c,d) { const p=[a,b,c,d].map(point);return new SplinePath(t=>{const u=1-t;return{x:u*u*u*p[0].x+3*u*u*t*p[1].x+3*u*t*t*p[2].x+t*t*t*p[3].x,y:u*u*u*p[0].y+3*u*u*t*p[1].y+3*u*t*t*p[2].y+t*t*t*p[3].y};},p); }
    static circle(cx,cy,radius) { if(!coordinate(cx)||!coordinate(cy)||!Number.isFinite(radius)||radius<=0||radius>1e7)throw new Error('Niepoprawny okrąg.');return new SplinePath(t=>({x:cx+radius*Math.cos(t*Math.PI*2),y:cy+radius*Math.sin(t*Math.PI*2)}),[{x:cx,y:cy},{x:radius,y:0}]); }
    getPoint(t) { if(!Number.isFinite(t))throw new Error('Parametr ścieżki musi być skończony.');const p=this._evaluate(Math.max(0,Math.min(1,t)));return new Vector2(p.x,p.y); }
    getTangent(t) { if(!Number.isFinite(t))throw new Error('Niepoprawny parametr ścieżki.');const x=Math.max(0,Math.min(1,t));let a=Math.max(0,x-1/SAMPLES),b=Math.min(1,x+1/SAMPLES);if(a===b)return new Vector2();const p=this._evaluate(a),q=this._evaluate(b),n=Math.hypot(q.x-p.x,q.y-p.y);return n?new Vector2((q.x-p.x)/n,(q.y-p.y)/n):new Vector2(); }
    getLength() { return this.length; }
    getPointAtDistance(distance) { if(!Number.isFinite(distance))throw new Error('Odległość musi być skończona.');if(this.length===0)return this.getPoint(0);const d=Math.max(0,Math.min(this.length,distance));let lo=0,hi=this._table.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(this._table[mid].d<d)lo=mid;else hi=mid;}const a=this._table[lo],b=this._table[hi],f=b.d===a.d?0:(d-a.d)/(b.d-a.d);return this.getPoint(a.t+(b.t-a.t)*f); }
  }
  class PathFollower extends Component {
    constructor(path,speed=100) { super();if(!(path instanceof SplinePath))throw new Error('PathFollower wymaga SplinePath.');this.path=path;this._speed(speed);this.mode='once';this.distance=0;this.playing=true;this.rotateToPath=false;this._direction=1; }
    _speed(v){if(!Number.isFinite(v)||v<0)throw new Error('Prędkość ścieżki musi być nieujemna i skończona.');this.speed=v;}
    onCreate(){this._place();}
    _place(){if(!this.gameObject)return;const d=this.path.getLength(),at=this.path.getPointAtDistance(this.distance);this.transform.x=at.x;this.transform.y=at.y;if(this.rotateToPath&&d>0){const a=this.path.getPointAtDistance(Math.max(0,this.distance-.01)),b=this.path.getPointAtDistance(Math.min(d,this.distance+.01));const x=(b.x-a.x)*this._direction,y=(b.y-a.y)*this._direction;if(Math.hypot(x,y)>1e-12)this.transform.rotation=Math.atan2(y,x);}}
    onUpdate(dt){if(!Number.isFinite(dt)||dt<0)throw new Error('Delta czasu musi być nieujemny i skończony.');this._speed(this.speed);if(!(this.path instanceof SplinePath)||!Number.isFinite(this.distance)||!['once','loop','ping-pong'].includes(this.mode)||!Number.isFinite(this.speed*dt))throw new Error('Niepoprawny PathFollower.');this.distance=Math.max(0,Math.min(this.path.getLength(),this.distance));if(!this.playing)return;const length=this.path.getLength();if(length===0){this.distance=0;this.playing=false;this._place();return;}if(this.mode==='once'){this._direction=1;this.distance=Math.min(length,this.distance+this.speed*dt);if(this.distance>=length)this.playing=false;}else if(this.mode==='loop'){this._direction=1;this.distance=(this.distance+this.speed*dt)%length;}else if(this.mode==='ping-pong'){const phase=this._direction===1?this.distance:2*length-this.distance;let next=(phase+this.speed*dt)%(2*length);if(next<=length){this.distance=next;this._direction=1;}else{this.distance=2*length-next;this._direction=-1;}}else throw new Error('Tryb ścieżki: once, loop albo ping-pong.');this._place();}
    play(){this.playing=true;return this;}
    stop(){this.playing=false;return this;}
    restart(){this.distance=0;this._direction=1;this.playing=true;this._place();return this;}
  }
  return {SplinePath,PathFollower};
}
