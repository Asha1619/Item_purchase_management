import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getPurchases } from '../services/purchaseService.js';

function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString();
}

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getPurchases()
      .then((data) => { if (mounted) setPurchases(Array.isArray(data) ? data : []); })
      .catch((err) => { if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load purchases.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const columns = [
    { key: 'id', header: 'ID', render: (r) => `#${r.id}` },
    { key: 'purchase_date', header: 'Date', render: (r) => fmtDate(r.purchase_date) },
    { key: 'supplier_name', header: 'Supplier', render: (r) => r.supplier_name || '—' },
    { key: 'item_count', header: 'Items', render: (r) => r.item_count ?? r.items_count ?? '—' },
    { key: 'total_amount', header: 'Total', render: (r) => (r.total_amount != null ? Number(r.total_amount).toFixed(2) : '—') },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => <Link className="btn btn-sm" to={`/purchases/${row.id}`}>View</Link>,
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Purchases"
        subtitle="Track purchase records."
        action={<Link className="btn btn-primary" to="/purchases/create">Create Purchase</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={purchases} rowKey="id" />}
      </div>
    </div>
  );
}
