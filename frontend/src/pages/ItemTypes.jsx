import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { createItemType, deleteItemType, getItemTypes, updateItemType } from '../services/itemTypeService.js';

const emptyForm = { name: '', description: '' };

export default function ItemTypes() {
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getItemTypes();
      setTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load item types.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await updateItemType(editingId, form);
        setMessage('Item type updated.');
      } else {
        await createItemType(form);
        setMessage('Item type created.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save item type.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setForm({ name: row.name || '', description: row.description || '' });
    setMessage('');
    setError('');
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item type?')) return;
    setError('');
    setMessage('');
    try {
      await deleteItemType(id);
      setMessage('Item type deleted.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete item type.');
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'description', header: 'Description', render: (r) => r.description || '—' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button className="btn btn-sm" onClick={() => handleEdit(row)}>Edit</button>
          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader title="Item Types" subtitle="Create and manage categories for your items." />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="panel">
        <h2 className="panel-title">{editingId ? 'Edit Item Type' : 'Add Item Type'}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="field">
              <span>Name *</span>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Electronics" />
            </label>
            <label className="field">
              <span>Description</span>
              <input name="description" value={form.description} onChange={handleChange} placeholder="Optional description" />
            </label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Type' : 'Add Type'}
            </button>
            {editingId && (
              <button type="button" className="btn" onClick={handleCancel}>Cancel</button>
            )}
          </div>
        </form>
      </div>

      <div className="panel">
        <h2 className="panel-title">All Item Types</h2>
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={types} rowKey="id" />}
      </div>
    </div>
  );
}
