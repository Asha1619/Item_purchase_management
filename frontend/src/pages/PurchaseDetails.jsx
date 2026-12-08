import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { getPurchase } from '../services/purchaseService.js';

function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString();
}

export default function PurchaseDetails() {
  const { id } = useParams();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getPurchase(id)
      .then((data) => { if (mounted) setPurchase(data); })
      .catch((err) => { if (mounted) setError(err.response?.data?.message || err.message || 'Failed to load purchase.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  const lines = purchase?.items || purchase?.lines || [];

  const columns = [
    { key: 'item_name', header: 'Item', render: (r) => r.item_name || r.name || '—' },
    { key: 'quantity', header: 'Qty', render: (r) => r.quantity ?? '—' },
    { key: 'unit_price', header: 'Unit Price', render: (r) => (r.unit_price != null ? Number(r.unit_price).toFixed(2) : '—') },
    {
      key: 'line_total',
      header: 'Line Total',
      render: (r) => {
        const total = r.line_total != null ? Number(r.line_total) : (Number(r.quantity) || 0) * (Number(r.unit_price) || 0);
        return total.toFixed(2);
      },
    },
  ];

  const total = purchase?.total_amount != null
    ? Number(purchase.total_amount)
    : lines.reduce((sum, r) => sum + (Number(r.quantity) || 0) * (Number(r.unit_price) || 0), 0);

  return (
    <div className="page">
      <PageHeader
        title={`Purchase #${id}`}
        subtitle="Purchase details and line items."
        action={<Link className="btn" to="/purchases">Back to Purchases</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="panel">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : purchase ? (
          <>
            <dl className="detail-grid">
              <div><dt>Supplier</dt><dd>{purchase.supplier_name || '—'}</dd></div>
              <div><dt>Purchase Date</dt><dd>{fmtDate(purchase.purchase_date)}</dd></div>
              <div><dt>Total Amount</dt><dd>{total.toFixed(2)}</dd></div>
              <div className="detail-full"><dt>Notes</dt><dd>{purchase.notes || '—'}</dd></div>
            </dl>
            <h2 className="panel-title section-title">Line Items</h2>
            <Table columns={columns} rows={lines} rowKey="id" emptyMessage="No line items." />
          </>
        ) : (
          <p className="muted">Purchase not found.</p>
        )}
      </div>
    </div>
  );
}
