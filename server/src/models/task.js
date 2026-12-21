import mongoose from 'mongoose';
import { CATEGORIES, PRIORITIES, STATUSES } from '../domain/task.js';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: '', trim: true, maxlength: 500 },
  status: { type: String, enum: STATUSES, default: 'Planned' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  category: { type: String, enum: CATEGORIES, default: 'Product' },
  dueDate: { type: String, default: null },
}, { timestamps: true, versionKey: false });

export const Task = mongoose.model('Task', taskSchema);
