import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { getItem, updateItem } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

const initial = {
  item_code: '',
  name: '',
  item_type_id: '',
  purchase_date: '',
  stock_available: 0,
  cost_price: '',
  active: '1',
};

function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [item, typeData] = await Promise.all([getItem(id), getItemTypes()]);
        if (!mounted) return;
        setTypes(Array.isArray(typeData) ? typeData : []);
        setForm({
          item_code: item.item_code || '',
          name: item.name || '',
          item_type_id: item.item_type_id ?? '',
          purchase_date: toDateInput(item.purchase_date),
          stock_available: item.stock_available ?? 0,
          cost_price: item.cost_price ?? 0,
          active: String(item.active ?? 1),
        });
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load item.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [id]);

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
      await updateItem(id, {
        item_code: form.item_code.trim() || null,
        name: form.name.trim(),
        item_type_id: Number(form.item_type_id),
        purchase_date: form.purchase_date,
        stock_available: stock,
        cost_price: costPrice,
        active: form.active === '1',
      });
      navigate(`/items/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Edit Item"
        subtitle={`Update details for item #${id}.`}
        action={<Link className="btn" to="/items">Back to Items</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="field">
                <span>Item Code</span>
                <input name="item_code" value={form.item_code} onChange={handleChange} placeholder="e.g. ITM-001" />
              </label>

              <label className="field">
                <span>Item Name *</span>
                <input name="name" value={form.name} onChange={handleChange} />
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
                <input name="cost_price" type="number" min="0" step="0.01" value={form.cost_price} onChange={handleChange} />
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
                {saving ? 'Saving...' : 'Update Item'}
              </button>
              <Link className="btn" to={`/items/${id}`}>Cancel</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
