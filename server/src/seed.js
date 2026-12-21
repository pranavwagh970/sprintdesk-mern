import { connectDatabase, disconnectDatabase } from './database.js';
import { Task } from './models/task.js';
import { parseTask } from './domain/task.js';

function relativeDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

const examples = [
  ['Define release milestones', 'Outline the key checkpoints for the next release.', 'Planned', 'High', 'Product', 1],
  ['Review customer feedback', 'Group recent feedback into actionable themes.', 'Planned', 'Medium', 'Research', 3],
  ['Prepare launch checklist', 'List the final handoff items for launch day.', 'Planned', 'Low', 'Operations', 5],
  ['Design dashboard layout', 'Explore the layout for the project overview.', 'In progress', 'High', 'Design', 0],
  ['Build activity timeline', 'Show recent workspace changes in order.', 'In progress', 'Medium', 'Engineering', 2],
  ['Map the onboarding flow', 'Document the steps for a new workspace.', 'In progress', 'Medium', 'Product', 4],
  ['Set up project workspace', 'Create the initial project structure and board.', 'Done', 'Low', 'Operations', -3],
  ['Publish kickoff notes', 'Share the project goals and initial decisions.', 'Done', 'Medium', 'Research', -1],
];

try {
  await connectDatabase();
  if (await Task.countDocuments()) {
    console.log('The workspace already contains tasks. No sample data was added.');
  } else {
    await Task.insertMany(examples.map(([title, description, status, priority, category, offset]) =>
      parseTask({ title, description, status, priority, category, dueDate: relativeDate(offset) })
    ));
    console.log('Added ' + examples.length + ' sample tasks.');
  }
} catch (error) {
  console.error('Could not seed the workspace: ' + error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

