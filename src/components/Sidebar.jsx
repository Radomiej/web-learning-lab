import LabNavigation, {LabIcon} from './LabNavigation.jsx';
import DailyProgress from './DailyProgress.jsx';
import StudentIdentity, {ConnectionStatus} from './StudentIdentity.jsx';
const clientVersion = typeof __LAB_CLIENT_VERSION__ === 'string' ? __LAB_CLIENT_VERSION__ : 'dev';
export default function Sidebar({
  telemetry,
  tracks,
  trackOrder,
  lessons,
  selectedTrack,
  selectedLessonId,
  selectedTask,
  completedTasks,
  onTrackChange,
  onLessonChange,
  score, onResetScore,
  onOpenSettings,
  onClose,
  isOpen = false,
}) {
  return (
    <nav
      className="sidebar"
      aria-label="Nawigacja kursu"
      data-open={String(isOpen)}
    >
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">
          <LabIcon name="html"/>
        </span>
        <div className="sidebar-brand-copy">
          <strong>Web Learning Lab</strong>
          <ConnectionStatus telemetry={telemetry} iconOnly/>
        </div>
        <button
          className="sidebar-close-button"
          type="button"
          aria-label="Zamknij panel lekcji"
          onClick={onClose}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m7 7 10 10M17 7 7 17" />
          </svg>
        </button>
        <button
          className="sidebar-settings-button"
          type="button"
          aria-label="Ustawienia kursu"
          onClick={onOpenSettings}
        ><LabIcon name="settings"/>
        </button>
      </div>

      <StudentIdentity telemetry={telemetry} compact />
      <DailyProgress completed={score} onReset={onResetScore} />

      <div className="sidebar-navigation-scroll">
      <LabNavigation groups={trackOrder.map(id=>({...tracks[id],id}))} groupId={selectedTrack}
        onGroupChange={onTrackChange} lessons={lessons} lessonId={selectedLessonId}
        onLessonChange={onLessonChange} completed={lesson=>lesson.tasks.length>0 && lesson.tasks.every(t=>completedTasks.includes(t.id))}/>
      <a className="lab-exam-link" href="#egzamin"><LabIcon name="exam"/>Egzamin próbny
      </a>
      <a className="sidebar-generator" href={`#zadania?lekcja=${encodeURIComponent(selectedLessonId)}&zadanie=${encodeURIComponent(selectedTask?.id || '')}&poziom=${selectedTask?.mode === 'guided' ? 'easy' : selectedTask?.mode === 'challenge' ? 'challenge' : 'standard'}`} onClick={onClose}><LabIcon name="generator"/>Generator zadań</a>
      </div>

      <div className="sidebar-footer">
        <span>{lessons.length} lekcji</span>
        <span className="offline-badge">
          <span className="status-dot" />
          lokalnie
        </span>
        <small className="sidebar-version" title={`Wersja laba: ${clientVersion}`}>v{clientVersion}</small>
      </div>
    </nav>
  );
}
