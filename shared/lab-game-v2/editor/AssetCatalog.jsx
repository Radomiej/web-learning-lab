import { useEffect, useState } from 'react';
import { assetManifest, Assets } from '../assets/Assets.js';
import './AssetCatalog.css';

const byKey = new Map(assetManifest.assets.map(asset => [asset.key, asset]));
const categories = { characters: 'Postacie i przeciwnicy', combat: 'Walka i efekty', world: 'Świat i przedmioty', terrain: 'Teren', ui: 'Interfejs' };
export function AssetPreview({ asset, size = 64 }) {
  const resolved = byKey.get(Assets[asset.constant] ?? asset.key) ?? asset;
  const { frame, source } = resolved;
  const scale = Math.min(size / frame.w, size / frame.h);
  return <span className="lab-asset-preview" aria-hidden="true" style={{ width: frame.w * scale, height: frame.h * scale }}><img src={`${import.meta.env.BASE_URL}game-assets/${source}`} alt="" loading="lazy" style={{ transform: `translate(${-frame.x * scale}px, ${-frame.y * scale}px) scale(${scale})` }} /></span>;
}

export function AssetCatalog({ language = 'java' }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [notice, setNotice] = useState('');
  const prefix = language === 'java' ? 'Assets' : 'GameLab.Assets';
  const matches = assetManifest.assets.filter(asset => (category === 'all' || asset.category === category) && `${asset.key} ${asset.constant}`.toLowerCase().includes(query.trim().toLowerCase()));
  async function copy(asset) {
    try { await navigator.clipboard.writeText(`${prefix}.${asset.constant}`); setNotice(`Skopiowano ${prefix}.${asset.constant}`); }
    catch { setNotice('Nie udało się skopiować. Zaznacz nazwę stałej na karcie.'); }
  }
  return <section className="lab-asset-catalog"><h3>Assety: grafiki dostępne w silniku</h3><p>Asset to gotowa grafika. Kliknij kartę, aby skopiować stałą do kodu. Podgląd uwzględnia aliasy używane przez silnik.</p>
    <div className="lab-asset-filters"><label>Znajdź grafikę<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="np. slime, coin, UI_BUTTON" /></label><label>Grupa<select value={category} onChange={event => setCategory(event.target.value)}><option value="all">Wszystkie</option>{Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label></div>
    <p>{matches.length} / {assetManifest.assets.length} grafik</p><p role="status">{notice}</p>
    <div className="lab-asset-grid">{matches.map(asset => <button type="button" className="lab-asset-card" key={asset.key} aria-label={`${asset.key} — kopiuj ${prefix}.${asset.constant}`} onClick={() => copy(asset)}><span className="lab-asset-slot"><AssetPreview asset={asset} /></span><code>{prefix}.{asset.constant}</code><small>„{asset.key}” · {asset.frame.w}×{asset.frame.h}</small></button>)}</div>
    {!matches.length && <p>Brak grafik pasujących do wyszukiwania.</p>}
  </section>;
}

export const animationExamples = [
  { title: 'Pocisk → trafienie', frames: ['FIREBALL', 'IMPACT', 'EXPLOSION'] },
  { title: 'Zmiana koloru Slime’a', frames: ['SLIME', 'SLIME_BLUE', 'SLIME_RED', 'SLIME_PURPLE'] },
  { title: 'Stany przycisku', frames: ['UI_BUTTON_RED', 'UI_BUTTON_RED_PRESSED'] },
];

export function AnimationCatalog({ language = 'java' }) {
  const [playing, setPlaying] = useState(() => !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [fps, setFps] = useState(6);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (!playing) return; const timer = setInterval(() => setTick(value => value + 1), 1000 / fps); return () => clearInterval(timer); }, [playing, fps]);
  const prefix = language === 'java' ? '' : 'GameLab.';
  return <section className="lab-animation-catalog"><h3>Animacje: sekwencje tekstur i płynny ruch</h3><p><code>SpriteAnimator</code> podmienia teksturę obiektu z komponentem <code>Sprite</code>. Katalog zawiera pojedyncze grafiki, bez gotowych klipów chodu i ataku postaci. Poniżej są przykładowe sekwencje z dostępnych assetów.</p>
    <div className="lab-animation-controls"><button className="button button--ghost" type="button" onClick={() => setPlaying(value => !value)}>{playing ? 'Zatrzymaj animacje' : 'Odtwórz animacje'}</button><label>Klatki na sekundę<select value={fps} onChange={event => { setFps(Number(event.target.value)); setTick(0); }}>{[2, 4, 6, 8, 12].map(value => <option key={value} value={value}>{value} FPS</option>)}</select></label></div>
    <div className="lab-animation-grid">{animationExamples.map(clip => {
      const current = tick % clip.frames.length;
      const names = clip.frames.map(name => `${prefix}Assets.${name}`).join(', ');
      const code = language === 'java' ? `object.addComponent(new SpriteAnimator(new Assets[]{${names}}, ${fps}));` : `object.addComponent(new GameLab.SpriteAnimator([${names}], ${fps}));`;
      return <article className="lab-animation-card" key={clip.title}><h4>{clip.title}</h4><div className="lab-animation-stage" role="img" aria-label={`${clip.title}: klatka ${current + 1} z ${clip.frames.length}`}><AssetPreview asset={byKey.get(Assets[clip.frames[current]])} size={96} /></div><p>{clip.frames.length} tekstur · {fps} FPS · pętla</p><div className="lab-animation-frames">{clip.frames.map((name, index) => <span key={name} data-active={current === index}><AssetPreview asset={byKey.get(Assets[name])} size={32} /><code>{name}</code></span>)}</div><pre><code>{code}</code></pre></article>;
    })}</div>
    <h3>Tweens: animacja właściwości obiektu</h3><p><code>Tweens</code> zmienia pozycję, skalę lub obrót w podanym czasie. <code>shake</code> dodaje wizualne drżenie. Czas podajemy w sekundach, kąt w radianach.</p><pre><code>{`${prefix}Tweens.position(object, 300, 120, 1);\n${prefix}Tweens.scale(object, 1.5, 1.5, 0.4);\n${prefix}Tweens.rotation(object, Math.PI, 0.8);\n${prefix}Tweens.shake(object, 5, 0.2);`}</code></pre><p>Efekty cząsteczek, błyskawice i ślady cięcia zobaczysz w zakładce „UI i przykłady”.</p>
  </section>;
}
