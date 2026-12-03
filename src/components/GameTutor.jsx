import TutorProposalPreview from '../../shared/lab-game-v2/editor/TutorProposalPreview.jsx';
import TutorTyping from '../../shared/lab-game-v2/editor/TutorTyping.jsx';
import { Fragment, useEffect, useRef, useState } from 'react';
import TutorToolCall from '../../shared/lab-game-v2/editor/TutorToolCall.jsx';
import { createTutorTrace } from '../../shared/lab-game-v2/tutorTools.js';
import { loadTutorConfig, sendTutorMessage } from '../services/tutorApi.js';
import { validateProposals } from '../services/tutorProposals.js';
import ChatMessage from './ChatMessage.jsx';

function TutorAvatar() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="13" rx="4" /><path d="M12 3v4M2 12v4m20-4v4M9 16h6" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /></svg>;
}

export default function GameTutor({ project, projectRevision, onApply, loadConfig = loadTutorConfig, sendMessage = sendTutorMessage }) {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [question, setQuestion] = useState('');
  const [includeCode, setIncludeCode] = useState(false);
  const [messages, setMessages] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [phase, setPhase] = useState('connecting');
  const draftRef = useRef('');
  const lastRequest = useRef(null);
  const pending = useRef(null);
  const conversationRef = useRef(null);
  useEffect(() => { const node = conversationRef.current; if (node) node.scrollTop = node.scrollHeight; }, [messages, busy, proposals, draft, phase]);
  useEffect(() => {
    let alive = true;
    loadConfig().then(value => { if (alive) { setConfig(value); setError(''); } }).catch(e => { if (alive) { setConfig(null); setError(e.message); } });
    return () => { alive = false; pending.current?.abort(); };
  }, [loadConfig, refresh]);
  function keepPartialReply() {
    // Leave room for the interruption marker within the server's 8000-character message limit.
    const content = draftRef.current.length > 7500 ? `${draftRef.current.slice(0, 7500)}\n[Fragment skrócony.]` : draftRef.current;
    if (content.trim() && !content.trimStart().startsWith('{')) {
      setMessages(items => [...items, { role: 'assistant', content, interrupted: true }]);
    }
    draftRef.current = '';
    setDraft('');
  }

  const model = config?.model || 'gpt-6-luna';
  async function ask(event, retry = false) {
    event.preventDefault();
    const text = retry ? lastRequest.current?.text : question.trim();
    if (pending.current || busy || !config?.configured || !model || !text) return;
    const history = retry ? lastRequest.current.history : [...messages, { role: 'user', content: text }].slice(-19);
    lastRequest.current = { text, history };
    const currentSnapshot = { project: structuredClone(project), revision: projectRevision };
    const controller = new AbortController(); pending.current = controller;
    draftRef.current = ''; setDraft(''); setPhase('connecting'); setBusy(true); setError(''); setProposals([]); setMessages(history); setQuestion('');
    const trace = createTutorTrace(toolCalls => setMessages(items => items.map((item, index) => index === history.length - 1 ? { ...item, toolCalls } : item)));
    controller.signal.addEventListener('abort', () => trace.finish('cancelled'), { once: true });
    try {
      const answer = await sendMessage({ model, messages: history.map(({ role, content, interrupted }) => ({ role, content: interrupted ? `${content}\n\n[Odpowiedź tutora została przerwana w tym miejscu.]` : content })), project: currentSnapshot.project, allowEdits: includeCode }, { signal: controller.signal, onEvent: event => { if (controller.signal.aborted || pending.current !== controller) return; if (event.type === 'delta') { draftRef.current += event.text; setDraft(draftRef.current); setPhase('responding'); } else if (event.type === 'status') setPhase(event.phase);
          else if (event.type === 'tool_call') trace.update(event); } });
      if (controller.signal.aborted || pending.current !== controller) return;
      if (typeof answer?.message !== 'string' || !answer.message.trim()) throw new Error('Tutor zwrócił pustą odpowiedź. Spróbuj ponownie.');
      const valid = validateProposals(answer.proposals ?? []);
      if (!includeCode && valid.length) throw new Error('Włącz Edytuj kod, aby otrzymać propozycje zmian.');
      draftRef.current = ''; setDraft('');
      setSnapshot(currentSnapshot);
      trace.finish();
      setMessages(items => [...items, { role: 'assistant', content: answer.message }]);
      setProposals(valid);
    } catch (e) { if (!controller.signal.aborted && pending.current === controller) { trace.finish('failed'); keepPartialReply(); setError(e.message); } }
    finally { if (pending.current === controller) { pending.current = null; setBusy(false); } }
  }
  function close() { pending.current?.abort(); pending.current = null; keepPartialReply(); setBusy(false); setOpen(false); }
  function cancel() { pending.current?.abort(); pending.current = null; keepPartialReply(); setBusy(false); }
  async function apply(proposal) {
    try {
      await onApply(proposal, snapshot);
      setProposals(items => items.filter(item => item.path !== proposal.path));
      setError('');
    } catch (e) { setError(e.message); }
  }
  if (config?.enabled === false) return null;
  return <section className="game-tutor" onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }}>
    {!open && <button className="game-tutor-launcher" type="button" title="Otwórz korepetytora AI" aria-expanded={false} aria-controls="game-tutor-content" onClick={() => setOpen(true)}><TutorAvatar /><span>Pomoc AI</span></button>}
    {open && <div id="game-tutor-content" className="game-tutor-content">
      <header className="game-tutor-heading"><span className="game-tutor-avatar"><TutorAvatar /></span><div><h2>Korepetytor AI</h2><small>Pomoc w tworzeniu gry</small></div><button className="game-tutor-close" type="button" aria-label="Zamknij panel korepetytora" title="Zamknij panel korepetytora" onClick={close}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></header>
      <div ref={conversationRef} className="game-tutor-conversation">
      {config && !config.configured && <p role="status">Korepetytor nie jest skonfigurowany na serwerze.</p>}
      <div className="game-tutor-history" aria-live="polite">{messages.map((message, index) => <Fragment key={index}><article data-role={message.role}><strong>{message.role === 'user' ? 'Ty' : 'Tutor'}</strong><ChatMessage text={message.content} />{message.interrupted && <small>Odpowiedź częściowa — przerwano</small>}</article>{message.toolCalls?.map(call=><TutorToolCall key={call.id} call={call}/>)}</Fragment>)}{draft && !draft.trimStart().startsWith('{') && <article data-role="assistant"><strong>Tutor</strong><ChatMessage text={draft}/>{!busy && <small>Odpowiedź częściowa</small>}</article>}{busy && !draft && <TutorTyping/>}{busy && !(messages.at(-1)?.toolCalls?.length && ['compiling', 'searching', 'editing'].includes(phase)) && <small className="tutor-stream-status" role="status">{phase === 'editing' ? 'Model przygotowuje propozycje zmian…' : phase === 'searching' ? 'Tutor przeszukuje dokumentację GameLab…' : phase === 'connecting' ? 'Łączenie z modelem…' : phase === 'thinking' ? 'Model pracuje nad odpowiedzią…' : 'Odbieranie odpowiedzi…'}</small>}</div>
      {proposals.map(proposal => <article className="game-tutor-proposal" key={proposal.path}><h3>{proposal.operation === 'delete' ? 'Usuń' : Object.hasOwn(project.files, proposal.path) ? 'Zmień' : 'Dodaj'}: {proposal.path}</h3><p>{proposal.reason}</p>{proposal.operation !== 'delete' && Object.hasOwn(project.files, proposal.path) && <p>Zastosowanie zaktualizuje ten plik.</p>}<TutorProposalPreview proposal={proposal}/><button className="button button--primary" type="button" onClick={() => apply(proposal)}>{proposal.operation === 'delete' ? 'Usuń' : 'Zastosuj'} {proposal.path}</button></article>)}
      {error && <><p role="alert">{error}</p>{!busy && <button className="button button--ghost" type="button" onClick={event => { if (lastRequest.current && config?.configured && model) ask(event, true); else { setError(''); setConfig(null); setRefresh(value => value + 1); } }}>Spróbuj ponownie</button>}</>}
      </div>
      <form onSubmit={ask}>
        <div className="game-tutor-compose"><label className="sr-only" htmlFor="tutor-question">Twoje pytanie</label><textarea id="tutor-question" maxLength={8000} title="Enter — wyślij; Shift+Enter — nowa linia" onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (!event.repeat) event.currentTarget.form?.requestSubmit(); } }} value={question} onChange={event => setQuestion(event.target.value)} disabled={busy} /><button className="game-tutor-send" aria-label="Wyślij pytanie" title="Wyślij wiadomość" disabled={busy || !config?.configured || !model || !question.trim()}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" /></svg></button></div>
        <div className="game-tutor-compose-options"><span className="game-tutor-model">{config?.modelLabel || 'GPT-6 Luna'}</span><label title="Pozwól tutorowi proponować zmiany plików przez narzędzie"><input type="checkbox" checked={includeCode} onChange={event => setIncludeCode(event.target.checked)} disabled={busy} /><span aria-hidden="true">Edytuj kod</span><span className="sr-only">Edytuj kod</span></label></div>
        {busy && <div className="game-tutor-actions"><button className="button button--ghost" type="button" onClick={cancel}>Anuluj</button></div>}
      </form>
    </div>}
  </section>;
}
