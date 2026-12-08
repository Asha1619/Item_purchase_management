import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { createItem } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

const initial = { name: '', sku: '', item_type_id: '', unit: '', price: '', stock_quantity: 0, description: '' };

export default function AddItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [types, setTypes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getItemTypes()
      .then((data) => setTypes(Array.isArray(data) ? data : []))
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Failed to load item types. Is the backend running?');
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name is required.');
    if (!form.item_type_id) return setError('Item type is required.');
    const qty = Number(form.stock_quantity);
    if (Number.isNaN(qty) || qty < 0 || !Number.isInteger(qty)) {
      return setError('Opening stock must be a whole number (0 or more).');
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: form.price === '' ? null : Number(form.price),
        item_type_id: Number(form.item_type_id),
        stock_quantity: qty,
      };
      await createItem(payload);
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Add Item" subtitle="Create a new item in the catalog." action={<Link className="btn" to="/items">Back to Items</Link>} />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Name *</span>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Item name" />
            </label>
            <label className="field">
              <span>SKU</span>
              <input name="sku" value={form.sku} onChange={handleChange} placeholder="SKU / code" />
            </label>
            <label className="field">
              <span>Item Type *</span>
              <select name="item_type_id" value={form.item_type_id} onChange={handleChange}>
                <option value="">Select type</option>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Unit</span>
              <input name="unit" value={form.unit} onChange={handleChange} placeholder="e.g. pcs, kg, box" />
            </label>
            <label className="field">
              <span>Price</span>
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} placeholder="0.00" />
            </label>
            <label className="field">
              <span>Opening Stock (In-hand Qty)</span>
              <input name="stock_quantity" type="number" min="0" step="1" value={form.stock_quantity} onChange={handleChange} placeholder="0" />
            </label>
            <label className="field field-full">
              <span>Description</span>
              <textarea name="description" value={form.description} onChange={handleChange} rows="3" placeholder="Optional description" />
            </label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create Item'}</button>
            <Link className="btn" to="/items">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
