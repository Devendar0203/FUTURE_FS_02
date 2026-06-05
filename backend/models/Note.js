const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    lead_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: [true, 'Lead reference is required'],
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      minlength: [1, 'Note cannot be empty'],
      maxlength: [5000, 'Note cannot exceed 5000 characters'],
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
  }
);

// Sort by latest by default
noteSchema.index({ lead_id: 1, created_at: -1 });

module.exports = mongoose.model('Note', noteSchema);
