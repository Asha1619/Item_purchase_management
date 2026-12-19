import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { deleteItem, getItem, updateItem } from '../services/itemService.js';

function fmtDate(value) {
  if (!value) return '—';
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

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItem(await getItem(id));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load item.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this item? Allowed only if it has no purchase history.')) return;
    setError('');
    setMessage('');
    try {
      await deleteItem(id);
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete item.');
    }
  };

  const handleToggleActive = async () => {
    if (!item) return;
    setError('');
    setMessage('');
    try {
      const nextActive = !(item.active === 1 || item.active === true);
      await updateItem(id, {
        name: item.name,
        item_type_id: item.item_type_id,
        purchase_date: toDateInput(item.purchase_date),
        stock_available: item.stock_available ?? 0,
        active: nextActive,
      });
      setMessage(`Item ${nextActive ? 'activated' : 'deactivated'}.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update status.');
    }
  };

  const stock = item ? Number(item.stock_available || 0) : 0;
  const availability = stock > 0 ? 'In Stock' : 'Out of Stock';
  const isActive = item && (item.active === 1 || item.active === true);

  return (
    <div className="page">
      <PageHeader
        title={item ? item.name : 'Item Details'}
        subtitle="View item master information."
        action={
          <div className="actions-row">
            <Link className="btn" to="/items">Back</Link>
            {item && <Link className="btn btn-primary" to={`/items/${id}/edit`}>Update</Link>}
            {item && (
              <button className="btn" onClick={handleToggleActive}>
                {isActive ? 'Deactivate' : 'Activate'}
              </button>
            )}
            {item && <button className="btn btn-danger" onClick={handleDelete}>Delete</button>}
          </div>
        }
      />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : item ? (
          <dl className="detail-grid">
            <div><dt>Item ID</dt><dd>{item.id}</dd></div>
            <div><dt>Item Code</dt><dd>{item.item_code || '-'}</dd></div>
            <div><dt>Item Name</dt><dd>{item.name}</dd></div>
            <div><dt>Item Type</dt><dd>{item.type_name || '-'}</dd></div>
            <div><dt>Purchase Date</dt><dd>{fmtDate(item.purchase_date)}</dd></div>
            <div><dt>Current Stock</dt><dd>{stock}</dd></div>
            <div><dt>Cost Price</dt><dd>{Number(item.cost_price || 0).toFixed(2)}</dd></div>
            <div>
              <dt>Availability</dt>
              <dd>
                <span className={availability === 'Out of Stock' ? 'badge badge-danger' : 'badge badge-ok'}>
                  {availability}
                </span>
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={isActive ? 'badge badge-ok' : 'badge badge-muted'}>
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </dd>
            </div>
          </dl>
        ) : (
          <p className="muted">Item not found.</p>
        )}
      </div>

      <div className="panel note-panel">
        <p className="muted">
          <strong>Rule:</strong> Items used in purchase history cannot be deleted. Mark them Inactive instead.
          Inactive items cannot be selected for new purchases.
        </p>
      </div>
    </div>
  );
}
