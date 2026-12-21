import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';

function memoryRepository() {
  const records = new Map();
  return {
    list: async () => [...records.values()],
    create: async (data) => {
      const task = { ...data, _id: randomBytes(12).toString('hex') };
      records.set(task._id, task);
      return task;
    },
    update: async (id, data) => {
      if (!records.has(id)) return null;
      const task = { ...records.get(id), ...data };
      records.set(id, task);
      return task;
    },
    remove: async (id) => {
      const task = records.get(id);
      records.delete(id);
      return task || null;
    },
  };
}

test('task lifecycle returns persisted changes through the API', async () => {
  const app = createApp(memoryRepository());
  const health = await request(app).get('/api/health').expect(200);
  assert.equal(health.body.data.status, 'ok');
  assert.deepEqual((await request(app).get('/api/tasks').expect(200)).body.data, []);

  const created = await request(app).post('/api/tasks')
    .send({ title: '  Plan release  ', dueDate: '2026-02-28' }).expect(201);
  const { _id, title, status, priority, category } = created.body.data;
  assert.equal(title, 'Plan release');
  assert.equal(status, 'Planned');
  assert.equal(priority, 'Medium');
  assert.equal(category, 'Product');

  const updated = await request(app).patch('/api/tasks/' + _id)
    .send({ status: 'In progress', priority: 'High' }).expect(200);
  assert.equal(updated.body.data.status, 'In progress');
  assert.equal(updated.body.data.priority, 'High');
  assert.equal((await request(app).get('/api/tasks').expect(200)).body.data[0].status, 'In progress');

  await request(app).delete('/api/tasks/' + _id).expect(204);
  assert.deepEqual((await request(app).get('/api/tasks').expect(200)).body.data, []);
  await request(app).delete('/api/tasks/' + _id).expect(404);
});

test('invalid task fields and dates return useful messages', async () => {
  const app = createApp(memoryRepository());
  const response = await request(app).post('/api/tasks').send({
    title: ' ', status: 'Unknown', priority: 'Urgent', dueDate: '2026-02-30',
  }).expect(400);
  assert.deepEqual(Object.keys(response.body.error.fields).sort(), ['dueDate', 'priority', 'status', 'title']);
  await request(app).post('/api/tasks').send({ title: 'x'.repeat(101) }).expect(400);
  await request(app).post('/api/tasks').send({ title: 'Valid', description: 'x'.repeat(501) }).expect(400);
  await request(app).post('/api/tasks').send({ title: 'Valid', dueDate: '2028-02-29' }).expect(201);
  await request(app).post('/api/tasks').send({ title: 'Valid', dueDate: '2025-02-29' }).expect(400);
  await request(app).post('/api/tasks').send({ title: 'Valid', dueDate: false }).expect(400);
});

test('partial updates, missing records and malformed requests are handled', async () => {
  const app = createApp(memoryRepository());
  const id = (await request(app).post('/api/tasks').send({ title: 'Task', dueDate: '2026-12-21' }).expect(201)).body.data._id;
  const cleared = await request(app).patch('/api/tasks/' + id).send({ dueDate: null }).expect(200);
  assert.equal(cleared.body.data.dueDate, null);
  await request(app).patch('/api/tasks/' + id).send({}).expect(400);
  await request(app).patch('/api/tasks/' + id).send({ title: '' }).expect(400);
  await request(app).patch('/api/tasks/not-an-id').send({ status: 'Done' }).expect(400);
  await request(app).patch('/api/tasks/000000000000000000000000').send({ status: 'Done' }).expect(404);
  await request(app).post('/api/tasks').set('Content-Type', 'application/json').send('{').expect(400);
  await request(app).get('/api/unknown').expect(404);
});

test('an invalid partial date leaves the stored task unchanged', async () => {
  const app = createApp(memoryRepository());
  const created = await request(app).post('/api/tasks').send({ title: 'Task', dueDate: '2026-12-21' }).expect(201);
  const id = created.body.data._id;
  const invalid = await request(app).patch('/api/tasks/' + id).send({ dueDate: '2025-02-29' }).expect(400);
  assert.equal(invalid.body.error.fields.dueDate, 'Enter a valid date.');
  const listed = await request(app).get('/api/tasks').expect(200);
  assert.equal(listed.body.data[0].dueDate, '2026-12-21');
});

test('repository failures produce a consistent server error', async () => {
  const repository = memoryRepository();
  repository.list = async () => { throw new Error('Example database failure'); };
  const response = await request(createApp(repository)).get('/api/tasks').expect(500);
  assert.equal(response.body.error.message, 'Something went wrong. Please try again.');
});

