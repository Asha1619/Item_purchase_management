import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getStockSummary } from '../services/purchaseService.js';
import { getItems } from '../services/itemService.js';

export default function Stock() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // Prefer a dedicated stock endpoint; fall back to items list if backend doesn't have it yet.
        let data;
        try {
          data = await getStockSummary();
        } catch {
          data = await getItems();
        }
        if (!mounted) return;
        const list = Array.isArray(data) ? data : (data?.items || []);
        setRows(list);
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load stock.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      String(r.name || r.item_name || '').toLowerCase().includes(q) ||
      String(r.sku || '').toLowerCase().includes(q)
    );
  }, [rows, query]);

  const columns = [
    { key: 'name', header: 'Item', render: (r) => r.name || r.item_name || '—' },
    { key: 'sku', header: 'SKU', render: (r) => r.sku || '—' },
    { key: 'type_name', header: 'Type', render: (r) => r.type_name || r.item_type_name || '—' },
    { key: 'stock_quantity', header: 'In Stock', render: (r) => r.stock_quantity ?? r.quantity ?? r.available_quantity ?? 0 },
    { key: 'unit', header: 'Unit', render: (r) => r.unit || '—' },
  ];

  return (
    <div className="page">
      <PageHeader title="Stock" subtitle="Current stock levels by item." />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        <div className="filters">
          <input className="input" placeholder="Search item..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="panel">
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={filtered} rowKey="id" emptyMessage="No stock data." />}
      </div>
    </div>
  );
}
