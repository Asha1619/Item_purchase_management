import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { getItems } from '../services/itemService.js';
import { createPurchase } from '../services/purchaseService.js';

function today() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const emptyLine = () => ({ item_id: '', quantity: 1, selling_price: '' });

export default function CreatePurchase() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(today());
  const [lines, setLines] = useState([emptyLine()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getItems()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.response?.data?.message || err.message || 'Failed to load items.'));
  }, []);

  const activeItems = useMemo(
    () => items.filter((i) => i.active === 1 || i.active === true),
    [items]
  );

  const itemsById = useMemo(() => {
    const map = new Map();
    items.forEach((item) => map.set(String(item.id), item));
    return map;
  }, [items]);

  const totalSellingPrice = useMemo(() => {
    return lines.reduce((sum, line) => {
      if (!line.item_id) return sum;
      const qty = Number(line.quantity);
      const price = Number(line.selling_price);
      const lineTotal = (Number.isFinite(qty) ? qty : 0) * (Number.isFinite(price) ? price : 0);
      return sum + lineTotal;
    }, 0);
  }, [lines]);

  const updateLine = (index, patch) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (index) => {
    setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!orderId.trim()) return setError('Order ID is required.');
    if (!customerName.trim()) return setError('Customer name is required.');
    if (!purchaseDate) return setError('Purchase date is required.');

    const selectedLines = lines.filter((line) => line.item_id);
    if (selectedLines.length === 0) return setError('Purchase must contain at least one item.');

    const seen = new Set();
    for (const line of selectedLines) {
      if (seen.has(String(line.item_id))) {
        return setError('Duplicate item in the same order is not allowed.');
      }
      seen.add(String(line.item_id));

      const item = itemsById.get(String(line.item_id));
      const quantity = Number(line.quantity);
      const sellingPrice = Number(line.selling_price);
      if (!item) return setError('Selected item was not found. Refresh and try again.');
      if (!(item.active === 1 || item.active === true)) {
        return setError(`Item is inactive and cannot be purchased: ${item.name}`);
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return setError(`Quantity must be greater than zero for ${item.name}.`);
      }
      if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        return setError(`Selling price must be 0 or more for ${item.name}.`);
      }
      if (quantity > Number(item.stock_available || 0)) {
        return setError(
          `Insufficient stock for ${item.name}. Available: ${item.stock_available}, requested: ${quantity}.`
        );
      }
    }

    setSaving(true);
    try {
      const created = await createPurchase({
        order_id: orderId.trim(),
        customer_name: customerName.trim(),
        purchase_date: purchaseDate,
        items: selectedLines.map((line) => ({
          item_id: Number(line.item_id),
          quantity: Number(line.quantity),
          selling_price: Number(line.selling_price || 0),
        })),
      });
      navigate(`/purchases/${created.id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create purchase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Create Purchase / Order"
        subtitle="Create one order with multiple items. Stock is validated and deducted after save."
        action={<Link className="btn" to="/purchases">Back to Purchases</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <div className="panel">
          <h2 className="panel-title">Purchase Information</h2>
          <div className="form-grid">
            <label className="field">
              <span>Order ID *</span>
              <input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="e.g. PO-00001" />
            </label>
            <label className="field">
              <span>Customer Name *</span>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer name" />
            </label>
            <label className="field">
              <span>Purchase Date *</span>
              <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </label>
          </div>
          <p className="muted small-note">
            Only <strong>Active</strong> items can be selected. Quantity must not exceed available stock.
          </p>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Order Items</h2>
            <button type="button" className="btn btn-sm" onClick={addLine}>+ Add Item</button>
          </div>

          <div className="line-items">
            {lines.map((line, index) => {
              const selected = itemsById.get(String(line.item_id));
              const available = selected ? Number(selected.stock_available || 0) : null;
              const quantity = Number(line.quantity) || 0;
              const stockWarning = selected && quantity > available;
              const rate = selected ? Number(selected.cost_price || 0) : null;

              return (
                <div className="line-item" key={index}>
                  <div className="line-main">
                    <label className="field">
                      <span>Item *</span>
                      <select value={line.item_id} onChange={(e) => updateLine(index, { item_id: e.target.value })}>
                        <option value="">Select item</option>
                        {activeItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}{item.item_code ? ` (${item.item_code})` : ''}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field">
                      <span>Quantity *</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={line.quantity}
                        onChange={(e) => updateLine(index, { quantity: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Selling Price (per unit) *</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={line.selling_price}
                        onChange={(e) => updateLine(index, { selling_price: e.target.value })}
                        placeholder="0.00"
                      />
                    </label>

                    <div className="field line-remove">
                      <span>&nbsp;</span>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLine(index)} disabled={lines.length === 1}>
                        Remove
                      </button>
                    </div>
                  </div>

                  {selected && (
                    <div className="line-meta muted">
                      <span>Rate: {rate.toFixed(2)}</span>
                      <span>Stock: {available}</span>
                      <span>Line Total: {((Number.isFinite(quantity) ? quantity : 0) * (Number.isFinite(Number(line.selling_price)) ? Number(line.selling_price) : 0)).toFixed(2)}</span>
                      {stockWarning && <span className="field-error">Insufficient stock (available: {available})</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="form-actions" style={{ justifyContent: 'space-between' }}>
            <div className="muted"><strong>Total Selling Price:</strong> {totalSellingPrice.toFixed(2)}</div>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Purchase'}
          </button>
          <Link className="btn" to="/purchases">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
