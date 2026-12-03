import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    muscleGroup: { type: String, trim: true, default: 'Full Body' },
    category: { type: String, trim: true, default: 'Strength' },
    equipment: { type: String, trim: true, default: 'Bodyweight' },
    difficulty: { type: String, trim: true, default: 'Intermediate' },
    description: { type: String, trim: true, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Exercise = mongoose.model('Exercise', exerciseSchema);

export default Exercise;
