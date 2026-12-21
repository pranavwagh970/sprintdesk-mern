import { Task } from '../models/task.js';

export const taskRepository = {
  list: () => Task.find().sort({ createdAt: -1 }).lean(),
  create: async (data) => (await Task.create(data)).toObject(),
  update: (id, data) => Task.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean(),
  remove: (id) => Task.findByIdAndDelete(id).lean(),
};
