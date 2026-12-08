import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { getItem, updateItem } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

const initial = { name: '', sku: '', item_type_id: '', unit: '', price: '', stock_quantity: 0, description: '' };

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
          name: item.name || '',
          sku: item.sku || '',
          item_type_id: item.item_type_id ?? '',
          unit: item.unit || '',
          price: item.price ?? '',
          stock_quantity: item.stock_quantity ?? 0,
          description: item.description || '',
        });
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load item data. Is the backend running?');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [id]);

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
      return setError('Stock quantity must be a whole number (0 or more).');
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
      await updateItem(id, payload);
      navigate(`/items/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Edit Item" subtitle={`Update details for item #${id}.`} action={<Link className="btn" to="/items">Back to Items</Link>} />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="field">
                <span>Name *</span>
                <input name="name" value={form.name} onChange={handleChange} />
              </label>
              <label className="field">
                <span>SKU</span>
                <input name="sku" value={form.sku} onChange={handleChange} />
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
                <input name="unit" value={form.unit} onChange={handleChange} />
              </label>
              <label className="field">
                <span>Price</span>
                <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} />
              </label>
              <label className="field">
                <span>Stock Quantity (In-hand)</span>
                <input name="stock_quantity" type="number" min="0" step="1" value={form.stock_quantity} onChange={handleChange} />
              </label>
              <label className="field field-full">
                <span>Description</span>
                <textarea name="description" value={form.description} onChange={handleChange} rows="3" />
              </label>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Update Item'}</button>
              <Link className="btn" to={`/items/${id}`}>Cancel</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
