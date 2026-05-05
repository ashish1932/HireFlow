const Audit = require('../models/Audit');

const auditLog = (action, entity) => async (req, res, next) => {
  res.on('finish', async () => {
    if (res.statusCode < 400) {
      try {
        await Audit.create({
          performedBy: req.headers['x-user-email'] || 'system',
          userRole:    req.headers['x-user-role']  || 'unknown',
          action, 
          entity,
          entityId: req.params.id || '',
          details: JSON.stringify(req.body).slice(0, 200),
          ip: req.ip
        });
      } catch (e) { /* silent */ }
    }
  });
  next();
};

module.exports = auditLog;
