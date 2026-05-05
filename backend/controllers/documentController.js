const Document = require('../models/Document');

exports.getDocuments = async (req, res) => {
  try {
    res.json(await Document.find());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createDocument = async (req, res) => {
  try {
    res.json(await new Document(req.body).save());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
