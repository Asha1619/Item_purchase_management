import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { deleteItem, getItem } from '../services/itemService.js';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getItem(id)
      .then((data) => { if (mounted) setItem(data); })
      .catch((err) => { if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load item.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await deleteItem(id);
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete item.');
    }
  };

  return (
    <div className="page">
      <PageHeader
        title={item ? item.name : 'Item Details'}
        subtitle="View item information."
        action={
          <div className="actions-row">
            <Link className="btn" to="/items">Back</Link>
            {item && <Link className="btn btn-primary" to={`/items/${id}/edit`}>Edit</Link>}
            {item && <button className="btn btn-danger" onClick={handleDelete}>Delete</button>}
          </div>
        }
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : item ? (
          <dl className="detail-grid">
            <div><dt>ID</dt><dd>{item.id}</dd></div>
            <div><dt>Name</dt><dd>{item.name}</dd></div>
            <div><dt>SKU</dt><dd>{item.sku || '—'}</dd></div>
            <div><dt>Type</dt><dd>{item.type_name || item.item_type_name || '—'}</dd></div>
            <div><dt>Unit</dt><dd>{item.unit || '—'}</dd></div>
            <div><dt>Price</dt><dd>{item.price != null ? Number(item.price).toFixed(2) : '—'}</dd></div>
            <div><dt>Stock Quantity</dt><dd>{item.stock_quantity ?? item.quantity ?? 0}</dd></div>
            <div className="detail-full"><dt>Description</dt><dd>{item.description || '—'}</dd></div>
          </dl>
        ) : (
          <p className="muted">Item not found.</p>
        )}
      </div>
    </div>
  );
}
