import { lessons } from './lessons.js';

test('teaches border style before border width in CSS 204', () => {
  const lesson = lessons.find((candidate) => candidate.order === 204);
  const guidedTask = lesson.tasks.find((task) => task.mode === 'guided');
  const styleChecks = guidedTask.checks
    .filter((check) => check.type === 'computedStyle')
    .map((check) => check.property);

  expect(styleChecks).toEqual([
    'box-sizing',
    'padding-top',
    'border-top-style',
    'border-top-width',
  ]);
});

test('classic CSS adds a repair while preserving the previous independent deep link', async () => {
  const {createCourseRoutes,resolveCourseRoute} = await import('../services/courseRoutes.js');
  const routes = createCourseRoutes(lessons);
  for(const lesson of lessons.filter(l=>l.track==='css')){
    expect(lesson.tasks.map(t=>t.mode)).toEqual(['guided','modified','independent']);
    const route = routes.find(r=>r.task===lesson.tasks[2]);
    expect(resolveCourseRoute(routes,route.hash.replace('/3-','/2-'))).toBe(route);
  }
});
