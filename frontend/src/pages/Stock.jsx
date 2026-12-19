import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getItems } from '../services/itemService.js';

export default function Stock() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getItems()
      .then((data) => { if (mounted) setRows(Array.isArray(data) ? data : []); })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load stock.');
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      String(r.name || '').toLowerCase().includes(q) ||
      String(r.type_name || '').toLowerCase().includes(q)
    );
  }, [rows, query]);

  const columns = [
    { key: 'id', header: 'Item ID' },
    { key: 'name', header: 'Item', render: (r) => r.name || '—' },
    { key: 'type_name', header: 'Type', render: (r) => r.type_name || '—' },
    { key: 'stock_available', header: 'Current Stock', render: (r) => r.stock_available ?? 0 },
    {
      key: 'availability',
      header: 'Availability',
      render: (r) => {
        const label = r.availability || (Number(r.stock_available) > 0 ? 'In Stock' : 'Out of Stock');
        return (
          <span className={label === 'Out of Stock' ? 'badge badge-danger' : 'badge badge-ok'}>
            {label}
          </span>
        );
      },
    },
    {
      key: 'active',
      header: 'Status',
      render: (r) => {
        const isActive = r.active === 1 || r.active === true;
        return (
          <span className={isActive ? 'badge badge-ok' : 'badge badge-muted'}>
            {isActive ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Stock / Availability"
        subtitle="Current stock levels by item (In Stock / Out of Stock)."
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        <div className="filters">
          <input
            className="input"
            placeholder="Search item or type..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : (
          <Table columns={columns} rows={filtered} rowKey="id" emptyMessage="No stock data." />
        )}
      </div>
    </div>
  );
}
