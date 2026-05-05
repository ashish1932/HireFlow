import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';

const CATEGORIES = ['Policy', 'FAQ', 'Handbook', 'Benefit'];

const DocumentsView = ({ addToast }) => {
  const [documents, setDocuments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const data = await api.get('/documents');
      setDocuments(data);
    } catch (err) {
      console.error(err);
      addToast('Error loading documents', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const doc = {
      title: fd.get('title'),
      content: fd.get('content'),
      category: fd.get('category'),
      tags: fd.get('tags')?.split(',').map(t => t.trim()).filter(Boolean) || []
    };
    try {
      const data = await api.post('/documents', doc);
      setDocuments([...documents, data]);
      setShowForm(false);
      e.target.reset();
      addToast('Document created successfully');
    } catch (err) {
      addToast('Error creating document', 'warning');
    }
  };

  const deleteDocument = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      setDocuments(documents.filter(d => d._id !== id));
      addToast('Document deleted');
    } catch (err) {
      addToast('Error deleting document', 'warning');
    }
  };

  const filteredDocs = selectedCategory === 'all' 
    ? documents 
    : documents.filter(d => d.category === selectedCategory);

  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = documents.filter(d => d.category === cat).length;
    return acc;
  }, { all: documents.length });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Company Documents</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{documents.length} total documents</p>
        </div>
        <button className="btn-senior btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Document
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', padding: '0.5rem', background: 'var(--bg-card)', borderRadius: '12px' }}>
        {['all', ...CATEGORIES].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`btn-senior ${selectedCategory === cat ? 'btn-primary' : ''}`}
            style={{ 
              fontSize: '0.75rem', 
              padding: '0.4rem 1rem',
              borderRadius: '8px',
              border: selectedCategory === cat ? 'none' : '1px solid var(--border-subtle)',
              background: selectedCategory === cat ? 'var(--primary)' : 'white'
            }}
          >
            {cat === 'all' ? 'All' : cat} <span style={{ opacity: 0.6, marginLeft: '0.25rem' }}>{categoryCounts[cat] || 0}</span>
          </button>
        ))}
      </div>

      {showForm && (
        <div className="card-senior">
          <h3 style={{ marginBottom: '1rem' }}>New Document</h3>
          <form onSubmit={createDocument} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input type="text" name="title" className="form-input" required placeholder="e.g., Remote Work Policy" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" className="form-input" required>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Content</label>
              <textarea name="content" className="form-input" rows="4" required placeholder="Document content..." />
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input type="text" name="tags" className="form-input" placeholder="policy, remote, work-from-home" />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn-senior btn-primary">Create Document</button>
              <button type="button" className="btn-senior" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading documents...</div>
      ) : filteredDocs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No documents found. Click "New Document" to add one.
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Tags</th>
                <th>Created</th>
                <th style={{ width: '100px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map(doc => (
                <tr key={doc._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileText size={16} style={{ color: 'var(--primary)' }} />
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{doc.title}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-primary" style={{ padding: '0.25rem 0.75rem' }}>{doc.category}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {doc.tags?.map((tag, i) => (
                        <span key={i} style={{ 
                          display: 'inline-block', 
                          background: 'var(--primary-light)', 
                          color: 'var(--primary)',
                          padding: '0.125rem 0.6rem', 
                          borderRadius: '6px', 
                          fontSize: '0.7rem',
                          fontWeight: 500
                        }}>
                          {tag}
                        </span>
                      ))}
                      {(!doc.tags || doc.tags.length === 0) && <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={() => deleteDocument(doc._id)}
                      className="btn-senior"
                      style={{ 
                        background: '#fee2e2', 
                        color: '#dc2626', 
                        border: '1px solid #fecaca',
                        padding: '0.5rem',
                        borderRadius: '8px'
                      }}
                      title="Delete Document"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DocumentsView;