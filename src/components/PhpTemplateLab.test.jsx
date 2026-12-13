import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import PhpTemplateLab, { templateExample } from './PhpTemplateLab.jsx';

afterEach(cleanup);

it.each(['for','foreach'])('shows the boundary of %s and handles empty data', kind => {
  render(<PhpTemplateLab kind={kind}/>);
  const status = () => screen.getByRole('status').textContent;
  expect(status()).toContain('Obrót 1 z 3');
  fireEvent.click(screen.getByText('Następny obrót'));
  expect(status()).toContain(kind === 'for' ? '$i = 2' : 'Rzeka');
  fireEvent.click(screen.getByText('Następny obrót'));
  fireEvent.click(screen.getByText('Zakończ pętlę'));
  expect(status()).toContain('Liczba list 1, liczba wierszy 3');
  fireEvent.click(screen.getByText('Powtarzaj całą listę'));
  expect(status()).toContain('Liczba list 3, liczba wierszy 3');
  fireEvent.change(screen.getByRole('combobox'),{target:{value:'0'}});
  expect(status()).toContain('Liczba list 0, liczba wierszy 0');
  fireEvent.click(screen.getByText('Powtarzaj tylko wiersz'));
  expect(status()).toContain('Liczba list 1, liczba wierszy 0');
  expect(decodeURIComponent(screen.getByRole('link').href)).toContain(templateExample(kind,0,false).file);
});
