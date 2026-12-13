import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import SelectorLab from './SelectorLab.jsx';

afterEach(cleanup);

it.each(['css','css-gd'])('distinguishes tag, class and id in %s', track => {
  const {container} = render(<SelectorLab track={track} step={0}/>);
  const count = () => container.querySelectorAll('.is-hit').length;
  expect(count()).toBe(3);
  for (const [name,n] of [['item',0],['.item',2],['#item',0],[track === 'css' ? '#today' : '#quest',1]]) {
    fireEvent.click(screen.getByRole('button',{name}));
    expect(count()).toBe(n);
  }
});

it('distinguishes compound and descendant selectors', () => {
  const {container} = render(<SelectorLab track="css-gd" step={1}/>);
  for (const [name,n] of [['.rare',2],['.item.rare',1],['.item .rare',0],['.bag .rare',1]]) {
    fireEvent.click(screen.getByRole('button',{name}));
    expect(container.querySelectorAll('.is-hit')).toHaveLength(n);
  }
});

it('handles incomplete input and accepts different ways to match only the target', () => {
  render(<SelectorLab track="css" step={2}/>);
  for (const value of ['[','.hot','#today','.item.hot','[title]']) {
    fireEvent.change(screen.getByLabelText('Selektor CSS'),{target:{value}});
    expect(screen.getByRole('status').textContent.includes('Trafione')).toBe(['.item.hot','[title]'].includes(value));
  }
});
