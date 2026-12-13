import 'daisyui/components/badge.css';
import './labMenu.css';

export default function DailyProgress({ completed = 0, onReset }) {
  return <section className="lab-day" aria-label="Dzisiejsze ELO">
    <div className="lab-score">
      <span className="badge">ELO</span>
      <strong aria-live="polite">{completed}</strong>
      <button type="button" onClick={() => {
        if (window.confirm('Wyzerować dzisiejsze ELO i zaliczenia w tym Labie? Kod i arkusze pozostaną zapisane.')) onReset();
      }}>Reset</button>
    </div>
    <small>1 zadanie = 1 pkt · do północy</small>
  </section>;
}
