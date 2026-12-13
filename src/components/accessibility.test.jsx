import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';

test('exposes landmarks and labels for the editor workflow', { timeout: 20000 }, async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('navigation', { name: 'Nawigacja kursu' })).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  await user.click(screen.getByLabelText('Wybierz ścieżkę'));
  await user.click(screen.getByRole('tab', { name: 'CSS 6' }));
  const lessons = screen.getByRole('combobox', { name: 'Wybierz lekcję' });
  expect(lessons.options).toHaveLength(6);
  await user.selectOptions(lessons, 'css-selectors');
  expect(screen.getByRole('heading', { name: 'Selektory i kaskada', level: 1 })).toBeInTheDocument();
  await user.click(screen.getByRole('tab', {name:'styles.css'}));
  expect(screen.getByLabelText('Edytor styles.css')).toBeInTheDocument();
  expect(screen.getByRole('region', {name:'Podgląd na żywo'})).toBeInTheDocument();
});
