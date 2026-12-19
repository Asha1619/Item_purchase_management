import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { createItem } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

function today() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const initial = {
  item_code: '',
  name: '',
  item_type_id: '',
  purchase_date: today(),
  stock_available: 0,
  cost_price: '',
  active: '1',
};

export default function AddItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [types, setTypes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getItemTypes()
      .then((data) => setTypes(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.response?.data?.message || err.message || 'Failed to load item types.'));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) return setError('Item name is required.');
    if (!form.item_type_id) return setError('Item type is required.');
    if (!form.purchase_date) return setError('Purchase date is required.');

    const stock = Number(form.stock_available);
    if (!Number.isInteger(stock) || stock < 0) {
      return setError('Stock available cannot be negative and must be a whole number.');
    }

    const costPrice = Number(form.cost_price);
    if (!Number.isFinite(costPrice) || costPrice < 0) {
      return setError('Cost price must be 0 or more.');
    }

    setSaving(true);
    try {
      await createItem({
        item_code: form.item_code.trim() || null,
        name: form.name.trim(),
        item_type_id: Number(form.item_type_id),
        purchase_date: form.purchase_date,
        stock_available: stock,
        cost_price: costPrice,
        active: form.active === '1',
      });
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Add Item"
        subtitle="Create a new item in the item master."
        action={<Link className="btn" to="/items">Back to Items</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Item Code</span>
              <input name="item_code" value={form.item_code} onChange={handleChange} placeholder="e.g. ITM-001" />
            </label>

            <label className="field">
              <span>Item Name *</span>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Laptop" />
            </label>

            <label className="field">
              <span>Item Type *</span>
              <select name="item_type_id" value={form.item_type_id} onChange={handleChange}>
                <option value="">Select type</option>
                {types.map((t) => <option key={t.id} value={t.id}>{t.type_name}</option>)}
              </select>
            </label>

            <label className="field">
              <span>Purchase Date *</span>
              <input name="purchase_date" type="date" value={form.purchase_date} onChange={handleChange} />
            </label>

            <label className="field">
              <span>Stock Available *</span>
              <input name="stock_available" type="number" min="0" step="1" value={form.stock_available} onChange={handleChange} />
            </label>

            <label className="field">
              <span>Cost Price *</span>
              <input name="cost_price" type="number" min="0" step="0.01" value={form.cost_price} onChange={handleChange} placeholder="0.00" />
            </label>

            <label className="field">
              <span>Active / Inactive *</span>
              <select name="active" value={form.active} onChange={handleChange}>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Create Item'}
            </button>
            <Link className="btn" to="/items">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
