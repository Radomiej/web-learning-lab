import 'daisyui/components/radialprogress.css';
import './labMenu.css';

export default function DailyProgress({ completed, total }) {
  const percent = total ? Math.round(completed * 100 / total) : 0;
  return <section className="lab-day" aria-label="Postęp kursu">
    <div className="radial-progress" style={{ '--value': percent }} role="progressbar"
      aria-label="Dzisiejszy postęp" aria-valuenow={percent} aria-valuemax={100}>{percent}%</div>
    <div><strong>Dzisiaj · {completed} / {total}</strong><small>Reset o północy</small></div>
  </section>;
}
