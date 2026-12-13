import {it,expect} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import {allLessons} from '../data/curriculum.js';
import LayoutStudio from './LayoutStudio.jsx';

const tasks = allLessons.filter(l=>l.track==='layout').flatMap(l=>l.tasks);
it('gives each exercise its own goal',()=>{
  expect(new Set(tasks.map(t=>t.prompt)).size).toBe(24);
  for(const task of tasks) expect(task.starter.files['styles.css']).not.toEqual(task.solution.files['styles.css']);
});
it('changes only the pupil preview and keeps the selected width',()=>{
  const task=tasks[0];
  const view=css=><LayoutStudio order={301} task={task} css={css}/>;
  const {rerender}=render(view(''));
  const goal=screen.getByTitle(/Cel ·/).srcdoc;
  fireEvent.click(screen.getByText('Wąski ekran'));
  rerender(view('.item {color:orange}'));
  expect(screen.getByText('Wąski ekran').getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByTitle(/Twój CSS/).srcdoc).toContain('color:orange');
  expect(screen.getByTitle(/Cel ·/).srcdoc).toBe(goal);
});
