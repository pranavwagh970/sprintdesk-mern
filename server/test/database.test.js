import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { taskRepository } from '../src/repositories/taskRepository.js';

const uri = process.env.TEST_MONGODB_URI;

test('MongoDB persists the complete task lifecycle', { skip: !uri }, async () => {
  const dbName = 'sprintdesk_test_' + randomUUID().replaceAll('-', '');
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  try {
    const app = createApp(taskRepository);
    const created = await request(app).post('/api/tasks').send({
      title: 'Database workflow', status: 'Planned', priority: 'High', category: 'Engineering',
    }).expect(201);
    const id = created.body.data._id;
    const updated = await request(app).patch('/api/tasks/' + id).send({ status: 'Done' }).expect(200);
    assert.equal(updated.body.data.status, 'Done');
    const listed = await request(app).get('/api/tasks').expect(200);
    assert.equal(listed.body.data.length, 1);
    assert.equal(listed.body.data[0].status, 'Done');
    await request(app).delete('/api/tasks/' + id).expect(204);
    assert.equal((await request(app).get('/api/tasks').expect(200)).body.data.length, 0);
  } finally {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

