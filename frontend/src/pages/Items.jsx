import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { deleteItem, getItems } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

export default function Items() {
  const [items, setItems] = useState([]);
  const [types, setTypes] = useState([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [itemsData, typesData] = await Promise.all([getItems(), getItemTypes().catch(() => [])]);
      setItems(Array.isArray(itemsData) ? itemsData : []);
      setTypes(Array.isArray(typesData) ? typesData : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.sku || '').toLowerCase().includes(q);
      const matchesType = !typeFilter || String(item.item_type_id) === String(typeFilter);
      return matchesQuery && matchesType;
    });
  }, [items, query, typeFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await deleteItem(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete item.');
    }
  };

  const columns = [
    { key: 'name', header: 'Name', render: (r) => <Link className="link" to={`/items/${r.id}`}>{r.name}</Link> },
    { key: 'sku', header: 'SKU', render: (r) => r.sku || '—' },
    { key: 'type_name', header: 'Type', render: (r) => r.type_name || r.item_type_name || '—' },
    { key: 'unit', header: 'Unit', render: (r) => r.unit || '—' },
    { key: 'price', header: 'Price', render: (r) => (r.price != null ? Number(r.price).toFixed(2) : '—') },
    { key: 'stock_quantity', header: 'Stock', render: (r) => r.stock_quantity ?? r.quantity ?? 0 },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <Link className="btn btn-sm" to={`/items/${row.id}/edit`}>Edit</Link>
          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Items"
        subtitle="Manage your item catalog."
        action={<Link className="btn btn-primary" to="/items/add">Add Item</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel">
        <div className="filters">
          <input
            className="input"
            placeholder="Search by name or SKU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="panel">
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={filtered} rowKey="id" />}
      </div>
    </div>
  );
}
