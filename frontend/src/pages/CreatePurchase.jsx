import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { getItems } from '../services/itemService.js';
import { createPurchase } from '../services/purchaseService.js';

function today() {
  return new Date().toISOString().slice(0, 10);
}

const emptyLine = () => ({ item_id: '', quantity: 1, unit_price: '' });

export default function CreatePurchase() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [supplierName, setSupplierName] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(today());
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([emptyLine()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getItems()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Failed to load items. Is the backend running?');
      });
  }, []);

  const itemsById = useMemo(() => {
    const map = new Map();
    items.forEach((i) => map.set(String(i.id), i));
    return map;
  }, [items]);

  const updateLine = (index, patch) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  };

  const handleItemChange = (index, itemId) => {
    const item = itemsById.get(String(itemId));
    updateLine(index, {
      item_id: itemId,
      unit_price: item && item.price != null ? String(item.price) : lines[index].unit_price,
    });
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (index) => setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));

  const total = lines.reduce((sum, line) => {
    const qty = Number(line.quantity) || 0;
    const price = Number(line.unit_price) || 0;
    return sum + qty * price;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!supplierName.trim()) return setError('Supplier name is required.');
    if (!purchaseDate) return setError('Purchase date is required.');
    const cleanLines = lines
      .filter((l) => l.item_id)
      .map((l) => ({
        item_id: Number(l.item_id),
        quantity: Number(l.quantity),
        unit_price: Number(l.unit_price),
      }));
    if (cleanLines.length === 0) return setError('Add at least one item.');
    if (cleanLines.some((l) => !l.quantity || l.quantity <= 0)) return setError('Quantity must be greater than 0.');
    if (cleanLines.some((l) => l.unit_price < 0 || Number.isNaN(l.unit_price))) return setError('Unit price must be 0 or more.');

    setSaving(true);
    try {
      const payload = {
        supplier_name: supplierName.trim(),
        purchase_date: purchaseDate,
        notes: notes.trim() || null,
        items: cleanLines,
      };
      await createPurchase(payload);
      navigate('/purchases');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create purchase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Create Purchase" subtitle="Record a new purchase and update stock." action={<Link className="btn" to="/purchases">Back to Purchases</Link>} />
      {error && <div className="alert alert-error">{error}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <div className="panel">
          <h2 className="panel-title">Purchase Details</h2>
          <div className="form-grid">
            <label className="field">
              <span>Supplier Name *</span>
              <input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} placeholder="Supplier name" />
            </label>
            <label className="field">
              <span>Purchase Date *</span>
              <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </label>
            <label className="field field-full">
              <span>Notes</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="2" placeholder="Optional notes" />
            </label>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Items</h2>
            <button type="button" className="btn btn-sm" onClick={addLine}>+ Add line</button>
          </div>
          <div className="line-items">
            {lines.map((line, index) => {
              const lineTotal = (Number(line.quantity) || 0) * (Number(line.unit_price) || 0);
              return (
                <div className="line-item" key={index}>
                  <label className="field">
                    <span>Item *</span>
                    <select value={line.item_id} onChange={(e) => handleItemChange(index, e.target.value)}>
                      <option value="">Select item</option>
                      {items.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}{item.sku ? ` (${item.sku})` : ''}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Quantity *</span>
                    <input type="number" min="1" step="1" value={line.quantity} onChange={(e) => updateLine(index, { quantity: e.target.value })} />
                  </label>
                  <label className="field">
                    <span>Unit Price *</span>
                    <input type="number" min="0" step="0.01" value={line.unit_price} onChange={(e) => updateLine(index, { unit_price: e.target.value })} />
                  </label>
                  <div className="field">
                    <span>Line Total</span>
                    <div className="line-total">{lineTotal.toFixed(2)}</div>
                  </div>
                  <div className="field line-remove">
                    <span>&nbsp;</span>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLine(index)} disabled={lines.length === 1}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="total-row">
            <span>Total</span>
            <strong>{total.toFixed(2)}</strong>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create Purchase'}</button>
          <Link className="btn" to="/purchases">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
