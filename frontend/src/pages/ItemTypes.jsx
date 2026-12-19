import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { createItemType, deleteItemType, getItemTypes, updateItemType } from '../services/itemTypeService.js';

const emptyForm = { type_name: '' };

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

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.type_name.trim()) {
      setError('Item type name is required.');
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = { type_name: form.type_name.trim() };
      if (editingId) {
        await updateItemType(editingId, payload);
        setMessage('Item type updated.');
      } else {
        await createItemType(payload);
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
    setForm({ type_name: row.type_name || '' });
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
    { key: 'id', header: 'ID' },
    { key: 'type_name', header: 'Type Name', render: (r) => r.type_name },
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
      <PageHeader title="Item Types" subtitle="Create and manage item type categories (Electronics, Furniture, etc.)." />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="panel">
        <h2 className="panel-title">{editingId ? 'Edit Item Type' : 'Add Item Type'}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="field">
              <span>Type Name *</span>
              <input
                name="type_name"
                value={form.type_name}
                onChange={(e) => setForm({ type_name: e.target.value })}
                placeholder="e.g. Electronics"
              />
            </label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Type' : 'Add Type'}
            </button>
            {editingId && <button type="button" className="btn" onClick={handleCancel}>Cancel</button>}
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
