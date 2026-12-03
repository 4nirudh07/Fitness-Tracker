import mongoose from 'mongoose';

const workoutSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    focusArea: { type: String, trim: true, default: 'Full Body' },
    durationMinutes: { type: Number, min: 1, default: 45 },
    status: {
      type: String,
      enum: ['planned', 'completed'],
      default: 'planned',
    },
    notes: { type: String, trim: true, default: '' },
    exercises: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' }],
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const Workout = mongoose.model('Workout', workoutSchema);

export default Workout;
