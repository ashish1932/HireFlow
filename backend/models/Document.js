const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['Policy', 'FAQ', 'Handbook', 'Benefit'], default: 'Policy' },
  tags: [String]
}, { timestamps: true });

module.exports = mongoose.model('Document', DocumentSchema);
