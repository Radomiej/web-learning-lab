import app from '../../package.json';
import { useEffect, useState } from 'react';
import { studyDay, useStudyDay } from './useStudyDay.js';

// The three apps may share an origin. Keep their scoring independent.
const key = app.name + '.exam-score.v1';
let memory;
function read() {
  let saved;
  try { saved = memory ?? JSON.parse(localStorage.getItem(key)); } catch { saved = memory; }
  return saved?.day === studyDay() && Array.isArray(saved.ids) ? saved.ids : [];
}

function write(ids) {
  memory = { day: studyDay(), ids };
  try { localStorage.setItem(key, JSON.stringify(memory)); memory = undefined; } catch { /* local only */ }
  window.dispatchEvent(new Event(key));
}

// Only a new submission awards points. Opening yesterday's report never does.
export function awardExam(report) {
  write([...new Set([...read(), ...report.filter(row => row.passed).map(row => row.id)])]);
}

export function resetExamScore() { write([]); }

export function useExamScore() {
  const day = useStudyDay();
  const [count, setCount] = useState(() => read().length);
  useEffect(() => {
    const refresh = () => setCount(read().length);
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(key, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(key, refresh);
    };
  }, [day]);
  return count;
}
