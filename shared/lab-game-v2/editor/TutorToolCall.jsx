const labels = {
  compile_project: 'Sprawdź kompilację', capture_game_screenshot: 'Pobierz obraz gry',
  search_java_docs: 'Szukaj w dokumentacji', search_gamelab_docs: 'Szukaj w dokumentacji',
  propose_project_files: 'Przygotuj zmiany plików',
};
const states = { running: 'W toku', completed: 'Gotowe', failed: 'Błąd', cancelled: 'Przerwano', unavailable: 'Niedostępne' };
const text = value => (typeof value === 'string' ? value : JSON.stringify(value, null, 2))?.slice(0, 12000);
const resultLabel = value => typeof value === 'string' ? value.slice(0, 160)
  : value?.matches !== undefined ? `${value.matches} fragmentów dokumentacji`
    : value?.ok === true ? 'Kompilacja poprawna' : value?.ok === false ? 'Błędy kompilacji'
      : value?.files ? `${value.files.length} plików do zatwierdzenia` : '';

export default function TutorToolCall({ call }) {
  const preview = typeof call.preview === 'string' && call.preview.length <= 200000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(call.preview) ? call.preview : null;
  return <article className="tutor-tool-call" data-role="tool" data-status={call.status}>
    <header><strong>{labels[call.name] ?? call.name}</strong><span>{states[call.status] ?? call.status}</span></header>
    <code className="tutor-tool-name">{call.name}</code>
    {preview && <figure className="tutor-tool-image"><img src={preview} alt="Obraz gry dołączony do zapytania do tutora" /><figcaption>Obraz dołączony do zapytania do tutora</figcaption></figure>}
    {call.input !== undefined && <details><summary>Argumenty{typeof call.input?.query === 'string' ? `: ${call.input.query.slice(0, 160)}` : ''}</summary><pre>{text(call.input)}</pre></details>}
    {call.output !== undefined && <details open={call.status === 'failed' || call.status === 'unavailable'}><summary>Wynik: {resultLabel(call.output)}</summary><pre>{text(call.output)}</pre></details>}
  </article>;
}
