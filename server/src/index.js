import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './database.js';
import { taskRepository } from './repositories/taskRepository.js';

try {
  await connectDatabase();
  const port = Number(process.env.PORT || 5000);
  const server = createApp(taskRepository).listen(port, () => {
    console.log(`SprintDesk API listening on http://localhost:${port}`);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    });
  }
} catch (error) {
  console.error(`Could not start SprintDesk: ${error.message}`);
  process.exitCode = 1;
}
