import { lessons } from './lessons.js';
import { lessonBridge } from './coursePractice.js';
import { taskLearningFor } from './taskLearning.js';

const tracks = ['html', 'html-gd', 'css', 'css-gd', 'php'];

test.each(tracks)('%s lessons connect practice to a prediction with feedback', (track) => {
  const course = lessons.filter(lesson => lesson.track === track);
  expect(course.length).toBeGreaterThan(0);
  for (const lesson of course) {
    expect(lessonBridge(lesson), lesson.title).toBeTruthy();
    const questions = lesson.tasks.map(({ id }) => {
      const learning = taskLearningFor(id);
      const challenge = learning?.warmup ?? learning;
      expect(challenge?.prediction?.code, id).toBeTruthy();
      const { options, quizQuestion } = challenge.prediction;
      if (options?.length) {
        expect(options.filter(option => option.correct), id).toHaveLength(1);
      } else {
        expect(challenge.answer, id).toBeTruthy();
      }
      return quizQuestion || challenge.question;
    });
    if (track.startsWith('css') || lesson.order === 605) {
      expect(new Set(questions).size, lesson.title).toBe(3);
    }
  }
});
