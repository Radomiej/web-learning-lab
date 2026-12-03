import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import GameTutor from './GameTutor.jsx';

const project = { files: { 'game.js': 'student' } };
const loadConfig = async () => ({ enabled: true, configured: true, provider: 'openai', model: 'gpt-6-luna', modelLabel: 'GPT-6 Luna' });

test('shows GPT-6 Luna without a model picker and lets the student enable code proposals', async () => {
  const send = vi.fn(async () => ({ message: 'Gotowe', proposals: [] }));
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={send} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  expect(screen.queryByRole('button', { name: 'Wybierz model' })).not.toBeInTheDocument();
  expect(screen.queryByText('Co chcesz zbudować?')).not.toBeInTheDocument();
  expect(screen.queryByPlaceholderText('Napisz wiadomość…')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Edytuj kod' }));
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Sprawdź kod' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Gotowe');
  expect(send.mock.calls[0][0].project.files).toEqual(project.files);
  expect(send.mock.calls[0][0].model).toBe('gpt-6-luna');
  expect(send.mock.calls[0][0].allowEdits).toBe(true);
});

test('keeps file proposals off by default and applies only after an explicit click', async () => {
  let payload;
  const apply = vi.fn();
  render(<GameTutor project={project} projectRevision={0} onApply={apply} loadConfig={loadConfig} sendMessage={async value => {
    payload = value;
    return { message: 'Wyjaśnienie', proposals: value.allowEdits ? [{ path: 'components/Move.js', content: 'export class Move {}', reason: 'ruch' }] : [] };
  }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Pomóż z ruchem' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Wyjaśnienie');
  expect(payload.project).toEqual(project);
  expect(payload.allowEdits).toBe(false);
  expect(payload.model).toBe('gpt-6-luna');
  expect(apply).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: /Zastosuj/ })).not.toBeInTheDocument();
});

test('hides the tutor when TUTOR_ENABLED is false', async () => {
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={async () => ({ enabled: false, configured: false })} />);
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Pomoc AI' })).not.toBeInTheDocument());
});


it('keeps both consecutive student messages as user bubbles after a failed reply', async () => {
  const sendMessage = vi.fn().mockRejectedValueOnce(new Error('Przerwane połączenie'))
    .mockResolvedValueOnce({ message: 'Odpowiedź tutora', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  const input = screen.getByLabelText('Twoje pytanie');
  fireEvent.change(input, { target: { value: 'Pierwsze pytanie ucznia' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByRole('alert');
  fireEvent.change(input, { target: { value: 'Dopowiedzenie ucznia' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Odpowiedź tutora');
  expect([...document.querySelectorAll('.game-tutor-history > article')].map(node => node.dataset.role)).toEqual(['user', 'user', 'assistant']);
  expect(sendMessage.mock.calls[1][0].messages.map(message => message.role)).toEqual(['user', 'user']);
});

it('aborts on closing and ignores a late answer after reopening', async () => {
  let finish;
  let requestSignal;
  const sendMessage = vi.fn((_payload, options) => {
    requestSignal = options.signal;
    return new Promise(resolve => { finish = resolve; });
  });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Pierwsze pytanie' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  fireEvent.click(screen.getByRole('button', { name: 'Zamknij panel korepetytora' }));
  expect(requestSignal.aborted).toBe(true);
  finish({ message: 'Spóźniona odpowiedź', proposals: [] });
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await waitFor(() => expect(screen.queryByText('Spóźniona odpowiedź')).not.toBeInTheDocument());
});


it('keeps interrupted tutor text in history before the next student message', async () => {
  let notify;
  const sendMessage = vi.fn().mockImplementationOnce((_payload, options) => {
    notify = options.onEvent;
    return new Promise(() => {});
  }).mockResolvedValueOnce({ message: 'Dalsza odpowiedź', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  const input = screen.getByLabelText('Twoje pytanie');
  fireEvent.change(input, { target: { value: 'Jak zrobić skok?' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  act(() => notify({ type: 'delta', text: 'Dodaj kontroler platformówki.' }));
  await screen.findByText('Dodaj kontroler platformówki.');
  fireEvent.click(screen.getByRole('button', { name: 'Anuluj' }));
  expect(screen.getByText(/Odpowiedź częściowa/)).toBeInTheDocument();
  fireEvent.change(input, { target: { value: 'Kontynuuj' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Dalsza odpowiedź');
  expect(sendMessage.mock.calls[1][0].messages).toEqual([
    { role: 'user', content: 'Jak zrobić skok?' },
    { role: 'assistant', content: 'Dodaj kontroler platformówki.\n\n[Odpowiedź tutora została przerwana w tym miejscu.]' },
    { role: 'user', content: 'Kontynuuj' },
  ]);
  expect(screen.getAllByText('Dodaj kontroler platformówki.')).toHaveLength(1);
});


it('bounds an interrupted long reply so it cannot poison later request validation', async () => {
  let notify;
  const sendMessage = vi.fn().mockImplementationOnce((_payload, options) => {
    notify = options.onEvent; return new Promise(() => {});
  }).mockResolvedValueOnce({ message: 'Dalsza odpowiedź', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' })); await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Dłuższy przykład' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  act(() => notify({ type: 'delta', text: 'kod '.repeat(2100) }));
  fireEvent.click(screen.getByRole('button', { name: 'Anuluj' }));
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Dalej' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' })); await screen.findByText('Dalsza odpowiedź');
  const partial = sendMessage.mock.calls[1][0].messages.find(message => message.role === 'assistant');
  expect(partial.content.length).toBeLessThanOrEqual(8000);
  expect(partial.content).toContain('przerwana');
});


it('sends refreshed editor files on the next question with edits still disabled', async () => {
 const sendMessage=vi.fn(async()=>({message:'Sprawdziłem aktualny kod.',proposals:[]}));
 const {rerender}=render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Sprawdź kod'}});
 fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));await screen.findByText('Sprawdziłem aktualny kod.');
 const path=Object.keys(project.files)[0];
 const refreshed={...project,files:{...project.files,[path]:'// najnowsza treść z edytora'}};
 rerender(<GameTutor project={refreshed} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Napraw nowy błąd'}});
 fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await waitFor(()=>expect(sendMessage).toHaveBeenCalledTimes(2));
 expect(sendMessage.mock.calls[1][0].project.files[path]).toBe('// najnowsza treść z edytora');
 expect(sendMessage.mock.calls[1][0].allowEdits).toBe(false);
});

it('keeps separate tool bubbles in order after the final answer and out of model history',async()=>{
 const sendMessage=vi.fn(async(payload,{onEvent})=>{
  if(sendMessage.mock.calls.length===1){
   onEvent({type:'tool_call',id:'s1',name:'search_java_docs',status:'running',input:{query:'Camera2D'}});
   onEvent({type:'tool_call',id:'s1',name:'search_java_docs',status:'completed',output:{matches:2}});
   onEvent({type:'tool_call',id:'s2',name:'search_java_docs',status:'completed',input:{query:'Layers'},output:{matches:1}});
  }
  return {message:'Gotowa odpowiedź.',proposals:[]};
 });
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'szukaj'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await screen.findByText('Gotowa odpowiedź.');
 expect(document.querySelectorAll('[data-role="tool"]')).toHaveLength(2);
 expect(document.querySelectorAll('[data-role="tool"]')[0]).toHaveTextContent('Camera2D');
 expect(document.querySelectorAll('[data-role="tool"]')[1]).toHaveTextContent('Layers');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'dalej'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await waitFor(()=>expect(sendMessage).toHaveBeenCalledTimes(2));
 expect(sendMessage.mock.calls[1][0].messages.every(m=>!m.toolCalls&&['user','assistant'].includes(m.role))).toBe(true);
 expect(document.querySelectorAll('[data-role="tool"]')).toHaveLength(2);
});
