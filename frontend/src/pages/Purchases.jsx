import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getPurchases } from '../services/purchaseService.js';

function fmtDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleDateString();
}

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getPurchases()
      .then((data) => { if (mounted) setPurchases(Array.isArray(data) ? data : []); })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load purchases.');
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const columns = [
    { key: 'order_id', header: 'Order ID', render: (r) => r.order_id },
    { key: 'customer_name', header: 'Customer Name', render: (r) => r.customer_name || '-' },
    { key: 'purchase_date', header: 'Purchase Date', render: (r) => fmtDate(r.purchase_date) },
    { key: 'total_selling_price', header: 'Total Selling Price', render: (r) => Number(r.total_selling_price || 0).toFixed(2) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <Link className="btn btn-sm" to={`/purchases/${row.id}`}>View Details</Link>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Purchases"
        subtitle="Purchase history. Purchases cannot be deleted."
        action={<Link className="btn btn-primary" to="/purchases/create">Create Purchase</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={purchases} rowKey="id" />}
      </div>
    </div>
  );
}
