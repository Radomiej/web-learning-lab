import { useEffect, useRef, useState } from 'react';
import { awardExam } from '../hooks/useExamScore.js';
import { title, tasks, evaluate, Preview } from './examSubject.jsx';
import ExamPanel, { hasAnswer, startWork } from './ExamPanel.jsx';

const key = 'exam.' + tasks[0].id + '.v1';
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (tasks.some(task => task.id === saved?.active) && saved.drafts && saved.passed &&
      (!saved.report || tasks.every((task, i) => saved.report[i]?.id === task.id))) return saved;
  } catch { /* Missing or blocked tab storage. */ }
  return startWork(tasks);
}

export default function ExamWorkspace({ onBack }) {
  const [work, setWork] = useState(restore);
  const [operation, setOperation] = useState('');
  const busy = Boolean(operation);
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const activeRun = useRef(null);
  const task = tasks.find(item => item.id === work.active);
  const code = work.drafts[task.id] ?? task.starter;
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(work)); setWarning(false); }
    catch { setWarning(true); }
  }, [work]);
  useEffect(() => () => activeRun.current?.abort(), []);

  function change(next) {
    setWork(next);
    setOutput(null);
    setError('');
  }

  async function run(submit) {
    if (activeRun.current || work.report) return;
    const controller = new AbortController();
    activeRun.current = controller;
    setOperation(submit ? 'Sprawdzam odpowiedzi…' : 'Uruchamiam kod…');
    setError('');
    setOutput(null);
    try {
      if (!submit) {
        const response = await evaluate(task, code, false, controller.signal);
        if (!controller.signal.aborted) setOutput(response.output);
        return;
      }
      const report = [];
      for (const entry of tasks) {
        const grade = hasAnswer(entry, work)
          ? await evaluate(entry, work.drafts[entry.id], true, controller.signal)
          : { passed: false, message: 'Brak odpowiedzi.' };
        if (controller.signal.aborted) return;
        report.push({ id: entry.id, passed: grade.passed, message: grade.message });
      }
      const passed = Object.fromEntries(report.map(row => [row.id, row.passed]));
      awardExam(report);
      setWork({ ...work, report, passed });
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message || 'Nie udało się wykonać kodu. Spróbuj ponownie.');
    } finally {
      activeRun.current = null;
      setOperation('');
    }
  }

  return <main className="lab-paper">
    <header><button type="button" onClick={onBack}>← Wróć do kursu</button><span>Egzamin próbny</span></header>
    <h1>{title}</h1>
    <p>Pracuj samodzielnie. Możesz uruchamiać kod bez oceny. Po oddaniu zobaczysz wynik i wskazówki. Próba zapisuje się w tej karcie.</p>
    {warning && <p role="alert">Brak zapisu w tej karcie. Odświeżenie może usunąć odpowiedzi.</p>}
    {error && <p role="alert">{error}</p>}
    <ExamPanel tasks={tasks} work={work} ready={!busy} busy={operation} onSubmit={() => run(true)}
      onSelect={active => change({ ...work, active })} onRetry={() => change(startWork(tasks))} />
    <section className="exam-code">
      <h2>{tasks.indexOf(task) + 1}. {task.lessonTitle}</h2>
      <p>{task.prompt}</p>
      <label htmlFor="exam-code">{task.file}</label>
      <textarea id="exam-code" spellCheck={false} readOnly={busy || Boolean(work.report)}
        value={code} onChange={event => change({ ...work, drafts: { ...work.drafts, [task.id]: event.target.value } })} />
      {!work.report && <button type="button" disabled={busy} onClick={() => run(false)}>Uruchom</button>}
      {output != null && <Preview output={output} />}
    </section>
  </main>;
}
