// Each Lab builds independently. Run with --check to detect drift.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../src/', import.meta.url);
const common = ['components/LabNavigation.jsx', 'components/DailyProgress.jsx', 'components/labMenu.css',
  'components/ExamPanel.jsx', 'components/examPanel.css', 'hooks/useStudyDay.js',
  'hooks/useExamScore.js', 'hooks/useExamScore.test.js'];
for (const repo of ['java-lab', 'databases']) {
  const files = repo === 'java-lab' ? [...common, 'components/ExamWorkspace.jsx', 'components/AssignmentRoot.jsx'] : common;
  for (const file of files) {
    const source = readFileSync(new URL(file, root));
    const target = new URL('../../' + repo + '/src/' + file, root);
    if (!process.argv.includes('--check')) writeFileSync(target, source);
    else if (!source.equals(readFileSync(target))) throw Error('Different shared file: ' + target.pathname);
  }
}
