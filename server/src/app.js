import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AppError, parseTask } from './domain/task.js';

const clientBuild = fileURLToPath(new URL('../../client/dist/', import.meta.url));

export function createApp(repository) {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.get('/api/tasks', async (_req, res) => res.json({ data: await repository.list() }));
  app.post('/api/tasks', async (req, res) => {
    const task = await repository.create(parseTask(req.body));
    res.status(201).json({ data: task });
  });

  function validateId(req, _res, next) {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return next(new AppError(400, 'Invalid task ID.'));
    next();
  }

  app.patch('/api/tasks/:id', validateId, async (req, res) => {
    const task = await repository.update(req.params.id, parseTask(req.body, { partial: true }));
    if (!task) throw new AppError(404, 'Task not found.');
    res.json({ data: task });
  });
  app.delete('/api/tasks/:id', validateId, async (req, res) => {
    const task = await repository.remove(req.params.id);
    if (!task) throw new AppError(404, 'Task not found.');
    res.status(204).end();
  });

  app.use('/api', (_req, _res, next) => next(new AppError(404, 'API endpoint not found.')));
  if (existsSync(clientBuild)) {
    app.use(express.static(clientBuild));
    app.get(/.*/, (_req, res) => res.sendFile(`${clientBuild}/index.html`));
  }
  app.use((_req, _res, next) => next(new AppError(404, 'Page not found.')));
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') error = new AppError(400, 'Invalid JSON body.');
    if (error.type === 'entity.too.large') error = new AppError(413, 'Request body is too large.');
    const status = error instanceof AppError ? error.status : 500;
    if (status === 500) console.error('Request failed:', error.message);
    res.status(status).json({ error: {
      message: status === 500 ? 'Something went wrong. Please try again.' : error.message,
      ...(error.fields ? { fields: error.fields } : {}),
    } });
  });
  return app;
}
