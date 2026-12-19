import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getItems } from '../services/itemService.js';
import { getPurchase, updatePurchase } from '../services/purchaseService.js';

function fmtDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleDateString();
}

function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const emptyLine = () => ({ item_id: '', quantity: 1, selling_price: '' });

export default function PurchaseDetails() {
  const { id } = useParams();
  const [purchase, setPurchase] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ order_id: '', customer_name: '', purchase_date: '', items: [emptyLine()] });

  useEffect(() => {
    let mounted = true;
    Promise.all([getPurchase(id), getItems().catch(() => [])])
      .then(([purchaseData, itemsData]) => {
        if (!mounted) return;
        setPurchase(purchaseData);
        setItems(Array.isArray(itemsData) ? itemsData : []);
      })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load purchase.');
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  const itemsById = useMemo(() => {
    const map = new Map();
    items.forEach((item) => map.set(String(item.id), item));
    return map;
  }, [items]);

  const selectedIds = useMemo(() => new Set(form.items.map((line) => String(line.item_id))), [form.items]);

  const selectableItems = useMemo(
    () => items.filter((item) => item.active === 1 || item.active === true || selectedIds.has(String(item.id))),
    [items, selectedIds]
  );

  const totalSellingPrice = useMemo(() => {
    return form.items.reduce((sum, line) => {
      if (!line.item_id) return sum;
      const qty = Number(line.quantity);
      const price = Number(line.selling_price);
      const lineTotal = (Number.isFinite(qty) ? qty : 0) * (Number.isFinite(price) ? price : 0);
      return sum + lineTotal;
    }, 0);
  }, [form.items]);

  const startEdit = () => {
    if (!purchase) return;
    setForm({
      order_id: purchase.order_id || '',
      customer_name: purchase.customer_name || '',
      purchase_date: toDateInput(purchase.purchase_date),
      items: purchase.items.length
        ? purchase.items.map((line) => ({ item_id: String(line.item_id), quantity: line.quantity, selling_price: line.selling_price ?? '' }))
        : [emptyLine()],
    });
    setError('');
    setMessage('');
    setEditing(true);
  };

  const updateLine = (index, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    }));
  };

  const addLine = () => setForm((prev) => ({ ...prev, items: [...prev.items, emptyLine()] }));
  const removeLine = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length === 1 ? prev.items : prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.order_id.trim()) return setError('Order ID is required.');
    if (!form.customer_name.trim()) return setError('Customer name is required.');
    if (!form.purchase_date) return setError('Purchase date is required.');

    const lines = form.items.filter((line) => line.item_id);
    if (lines.length === 0) return setError('Purchase must contain at least one item.');

    const oldQty = new Map();
    (purchase?.items || []).forEach((line) => {
      const itemId = String(line.item_id);
      oldQty.set(itemId, (oldQty.get(itemId) || 0) + Number(line.quantity));
    });

    const seen = new Set();
    for (const line of lines) {
      const key = String(line.item_id);
      if (seen.has(key)) return setError('Duplicate item in the same order is not allowed.');
      seen.add(key);

      const item = itemsById.get(key);
      const quantity = Number(line.quantity);
      const sellingPrice = Number(line.selling_price);
      if (!item) return setError('Selected item was not found. Refresh and try again.');
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return setError(`Quantity must be greater than zero for ${item.name}.`);
      }
      if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        return setError(`Selling price must be 0 or more for ${item.name}.`);
      }

      const previous = oldQty.get(key) || 0;
      const isActive = item.active === 1 || item.active === true;
      if (!isActive && previous === 0) return setError(`Item is inactive and cannot be purchased: ${item.name}`);
      if (!isActive && quantity > previous) return setError(`Inactive item quantity cannot be increased: ${item.name}`);

      const additional = quantity - previous;
      if (additional > 0 && additional > Number(item.stock_available || 0)) {
        return setError(`Insufficient stock for ${item.name}. Available: ${item.stock_available}, additional required: ${additional}.`);
      }
    }

    setSaving(true);
    try {
      const updated = await updatePurchase(id, {
        order_id: form.order_id.trim(),
        customer_name: form.customer_name.trim(),
        purchase_date: form.purchase_date,
        items: lines.map((line) => ({
          item_id: Number(line.item_id),
          quantity: Number(line.quantity),
          selling_price: Number(line.selling_price || 0),
        })),
      });
      setPurchase(updated);
      setEditing(false);
      setMessage('Purchase updated. Stock has been adjusted.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update purchase.');
    } finally {
      setSaving(false);
    }
  };

  const lines = purchase?.items || [];

  const columns = [
    { key: 'item_id', header: 'Item ID', render: (r) => r.item_id },
    { key: 'item_name', header: 'Item Name', render: (r) => r.item_name || '-' },
    { key: 'type_name', header: 'Item Type', render: (r) => r.type_name || '-' },
    { key: 'quantity', header: 'Quantity', render: (r) => r.quantity ?? '-' },
    { key: 'selling_price', header: 'Selling Price (per unit)', render: (r) => Number(r.selling_price || 0).toFixed(2) },
    {
      key: 'line_total',
      header: 'Line Total',
      render: (r) => ((Number(r.quantity) || 0) * (Number(r.selling_price) || 0)).toFixed(2),
    },
    { key: 'current_stock', header: 'Current Stock', render: (r) => r.current_stock ?? '-' },
  ];

  return (
    <div className="page">
      <PageHeader
        title={purchase ? `Purchase ${purchase.order_id}` : `Purchase #${id}`}
        subtitle="Purchase details (historical transaction, cannot be deleted)."
        action={
          <div className="actions-row">
            <Link className="btn" to="/purchases">Back to Purchases</Link>
            {purchase && !editing && (
              <button className="btn btn-primary" onClick={startEdit}>Update Purchase</button>
            )}
          </div>
        }
      />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <div className="panel"><p className="muted">Loading...</p></div>
      ) : !purchase ? (
        <div className="panel"><p className="muted">Purchase not found.</p></div>
      ) : editing ? (
        <div className="panel">
          <h2 className="panel-title">Update Purchase</h2>
          <form className="form" onSubmit={handleUpdate}>
            <div className="form-grid">
              <label className="field">
                <span>Order ID *</span>
                <input value={form.order_id} onChange={(e) => setForm((prev) => ({ ...prev, order_id: e.target.value }))} />
              </label>
              <label className="field">
                <span>Customer Name *</span>
                <input value={form.customer_name} onChange={(e) => setForm((prev) => ({ ...prev, customer_name: e.target.value }))} />
              </label>
              <label className="field">
                <span>Purchase Date *</span>
                <input type="date" value={form.purchase_date} onChange={(e) => setForm((prev) => ({ ...prev, purchase_date: e.target.value }))} />
              </label>
            </div>

            <div className="panel-header section-title">
              <h2 className="panel-title">Order Items</h2>
              <button type="button" className="btn btn-sm" onClick={addLine}>+ Add Item</button>
            </div>

            <div className="line-items">
              {form.items.map((line, index) => {
                const selected = itemsById.get(String(line.item_id));
                const available = selected ? Number(selected.stock_available || 0) : null;
                const rate = selected ? Number(selected.cost_price || 0) : null;
                return (
                  <div className="line-item" key={index}>
                    <div className="line-main">
                      <label className="field">
                        <span>Item *</span>
                        <select value={line.item_id} onChange={(e) => updateLine(index, { item_id: e.target.value })}>
                          <option value="">Select item</option>
                          {selectableItems.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}{item.item_code ? ` (${item.item_code})` : ''}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field">
                        <span>Quantity *</span>
                        <input type="number" min="1" step="1" value={line.quantity} onChange={(e) => updateLine(index, { quantity: e.target.value })} />
                      </label>

                      <label className="field">
                        <span>Selling Price *</span>
                        <input type="number" min="0" step="0.01" value={line.selling_price} onChange={(e) => updateLine(index, { selling_price: e.target.value })} placeholder="0.00" />
                      </label>

                      <div className="field line-remove">
                        <span>&nbsp;</span>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLine(index)} disabled={form.items.length === 1}>Remove</button>
                      </div>
                    </div>

                    {selected && (
                      <div className="line-meta muted">
                        <span>Rate: {rate.toFixed(2)}</span>
                        <span>Stock: {available}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="muted small-note">Stock is adjusted by the difference between the old and new quantity.</p>
            <div className="muted" style={{ marginTop: 8 }}><strong>Total Selling Price:</strong> {totalSellingPrice.toFixed(2)}</div>

            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Update Purchase'}</button>
              <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="panel">
            <dl className="detail-grid">
              <div><dt>Order ID</dt><dd>{purchase.order_id}</dd></div>
              <div><dt>Customer Name</dt><dd>{purchase.customer_name || '-'}</dd></div>
              <div><dt>Purchase Date</dt><dd>{fmtDate(purchase.purchase_date)}</dd></div>
              <div><dt>Total Selling Price</dt><dd>{Number(purchase.total_selling_price || 0).toFixed(2)}</dd></div>
            </dl>

            <h2 className="panel-title section-title">Purchase Items</h2>
            <Table columns={columns} rows={lines} rowKey="id" emptyMessage="No items in this purchase." />
          </div>
          <div className="panel note-panel">
            <p className="muted"><strong>Rule:</strong> Purchases are historical transactions and cannot be deleted.</p>
          </div>
        </>
      )}
    </div>
  );
}
