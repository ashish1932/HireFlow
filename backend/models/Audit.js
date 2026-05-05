const mongoose = require('mongoose');

const AuditSchema = new mongoose.Schema({
  performedBy: String,
  userRole: String,
  action: String,
  entity: String,
  entityId: String,
  details: String,
  ip: String
}, { timestamps: true });

module.exports = mongoose.model('Audit', AuditSchema);
