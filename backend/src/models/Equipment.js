import mongoose from 'mongoose';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../utils/constants.js';

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
      minlength: [2, 'Equipment name must be at least 2 characters'],
      maxlength: [120, 'Equipment name must not exceed 120 characters'],
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required'],
      enum: {
        values: EQUIPMENT_TYPES,
        message: 'Invalid equipment type',
      },
    },
    status: {
      type: String,
      required: [true, 'Equipment status is required'],
      enum: {
        values: EQUIPMENT_STATUSES,
        message: 'Invalid equipment status',
      },
      default: 'Active',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for fast filtering, searching, and sorting
equipmentSchema.index({ status: 1, type: 1 });
equipmentSchema.index({ name: 1 });
equipmentSchema.index({ updatedAt: -1 });
equipmentSchema.index({ name: 'text', description: 'text' });

const Equipment = mongoose.model('Equipment', equipmentSchema);

export default Equipment;
