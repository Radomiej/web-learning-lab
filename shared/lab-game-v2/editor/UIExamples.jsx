import effects from '../screenshots/effects-showcase.png';
import {Code} from './CodeExample.jsx';
import gallery from '../screenshots/ui-gallery.png';
import floating from '../screenshots/ui-floating-text.png';
import paused from '../screenshots/ui-paused.png';

export function UIExamples({language='javascript'}) {
 const java=language==='java';
 const code=java?`// GameMain.onCreate: panel i etykieta w pikselach ekranu.
createObject("Panel").setPosition(320,180)
    .addComponent(new NinePatch(300,160));
TextRenderer label = createObject("Label").setPosition(320,130)
    .addComponent(new TextRenderer("Zdrowie",20,"#ffffff"));
label.space = "screen";
ProgressBar hp = createObject("HP").setPosition(320,180)
    .addComponent(new ProgressBar(220,22));
hp.setValue(75,100);
Button button = createObject("Button").setPosition(320,225)
    .addComponent(new Button(160,42));
button.text = "Ulecz";
button.onClick = () -> hp.setProgress(100);`:`// MyGame.onCreate: panel i etykieta w pikselach ekranu.
this.createObject("Panel").setPosition(320,180)
  .addComponent(new GameLab.NinePatch(300,160));
const label = this.createObject("Label").setPosition(320,130)
  .addComponent(new GameLab.TextRenderer("Zdrowie",20,"#ffffff"));
label.space = "screen";
const hp = this.createObject("HP").setPosition(320,180)
  .addComponent(new GameLab.ProgressBar(220,22));
hp.setValue(75,100);
const button = this.createObject("Button").setPosition(320,225)
  .addComponent(new GameLab.Button(160,42));
button.text = "Ulecz";
button.onClick = () => hp.setProgress(100);`;
 return <section><h3>UI: panele, przyciski i napisy</h3>
  <p>NinePatch składa panel z dziewięciu części: narożniki zachowują rozmiar, środek się rozciąga. Button używa tej samej techniki. Etykieta to TextRenderer, a pasek wartości to ProgressBar.</p>
  <figure style={{margin:"1rem 0"}}><img src={gallery} alt="Galeria UI: trzy panele nine-patch, etykiety, paski HP, XP i złota oraz trzy przyciski" style={{width:'100%',maxWidth:640,height:'auto',imageRendering:'pixelated'}}/><figcaption>Rzeczywisty podgląd SDK: różne rozmiary paneli oraz trzy zestawy frame/track/fill pasków.</figcaption></figure>
  <p>Wklej przykład do {java?'GameMain.onCreate()':'MyGame.onCreate()'}. Efekt: panel z paskiem 75%; przycisk „Ulecz” ustawia 100%.</p>
  <pre><code><Code code={code}/></code></pre>
  <p>Panel ma domyślnie order=-1, etykiety i przyciski 0, FloatingText 100. layer i order ustalają kolejność rysowania; collider.layer określa osobno reguły fizyki. UITransform dodaje kotwicę i pivot, gdy element ma trzymać się krawędzi ekranu.</p>
  <h4>FloatingText: krótka informacja o trafieniu</h4>
  <p>Utwórz osobny obiekt: komponent przesunie go o 40 px w górę przez 0,8 s i usunie po tym czasie. Domyślnie tekst należy do świata; space="screen" umieszcza go w HUD.</p>
  <pre><code><Code code={java?'createObject("XP").setPosition(200,150)\n    .addComponent(new FloatingText("+10 XP",.8,40));':'this.createObject("XP").setPosition(200,150)\n  .addComponent(new GameLab.FloatingText("+10 XP",.8,40));'}/></code></pre>
  <figure style={{margin:"1rem 0"}}><img src={floating} alt="Po trafieniu pasek HP maleje, a napis minus 25 HP unosi się nad przyciskiem" style={{width:'100%',maxWidth:640,height:'auto',imageRendering:'pixelated'}}/><figcaption>Komunikat powstaje po akcji; nie jest stałą etykietą.</figcaption></figure>
  <h4>Kliknięcie, klawiatura i pauza</h4>
  <p>Kliknięcie aktywuje przycisk po zwolnieniu wewnątrz jego granic. Tab i Shift+Tab wybierają przyciski, Enter lub Spacja aktywują wybór. Żółty obrys pokazuje fokus. Shift+Escape oddaje fokus stronie. Button, ProgressBar i FloatingText działają podczas pauzy WORLD.</p>
  <figure style={{margin:"1rem 0"}}><img src={paused} alt="Galeria z komunikatem PAUZA: UI nadal działa" style={{width:'100%',maxWidth:640,height:'auto',imageRendering:'pixelated'}}/><figcaption>Pauza zatrzymuje świat gry; interfejs pozostaje aktywny.</figcaption></figure>
  <h4>Efekty świata: cząstki, błyskawica i cięcie</h4>
  <p>ParticleEmitter2D.flame() tworzy płomień, embers() żar. Lightning2D łączy punkty świata, HitSlash2D rysuje kierunkowy zamach. To grafika bez obrażeń. DestroyAfter jawnie sprząta osobny obiekt efektu po czasie; same Lightning2D i HitSlash2D usuwają tylko komponent.</p>
  <figure style={{margin:"1rem 0"}}><img src={effects} alt="Pokaz chain lightning, płomienia, żaru i kierunkowego śladu cięcia" style={{width:'100%',maxWidth:640,height:'auto',imageRendering:'pixelated'}}/><figcaption>Rzeczywisty pokaz JS: geometria błyskawicy i cięcia oraz pula cząstek, bez shaderów i dodatkowych colliderów.</figcaption></figure>
 </section>;
}
