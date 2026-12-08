import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { getItems } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';
import { getPurchases } from '../services/purchaseService.js';

export default function Dashboard() {
  const [stats, setStats] = useState({ itemTypes: 0, items: 0, purchases: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [types, items, purchases] = await Promise.all([
          getItemTypes().catch(() => []),
          getItems().catch(() => []),
          getPurchases().catch(() => []),
        ]);
        if (!mounted) return;
        setStats({
          itemTypes: Array.isArray(types) ? types.length : 0,
          items: Array.isArray(items) ? items.length : 0,
          purchases: Array.isArray(purchases) ? purchases.length : 0,
        });
      } catch (err) {
        if (mounted) setError(err.message || 'Failed to load dashboard data.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="page">
      <PageHeader title="Dashboard" subtitle="Overview of your inventory and purchase activity." />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Item Types</div>
          <div className="stat-value">{loading ? '—' : stats.itemTypes}</div>
          <Link className="stat-link" to="/item-types">Manage types</Link>
        </div>
        <div className="stat-card">
          <div className="stat-label">Items</div>
          <div className="stat-value">{loading ? '—' : stats.items}</div>
          <Link className="stat-link" to="/items">View items</Link>
        </div>
        <div className="stat-card">
          <div className="stat-label">Purchases</div>
          <div className="stat-value">{loading ? '—' : stats.purchases}</div>
          <Link className="stat-link" to="/purchases">View purchases</Link>
        </div>
      </div>
      <div className="panel">
        <h2 className="panel-title">Quick actions</h2>
        <div className="actions-row">
          <Link className="btn btn-primary" to="/items/add">Add Item</Link>
          <Link className="btn" to="/purchases/create">Create Purchase</Link>
          <Link className="btn" to="/stock">Check Stock</Link>
        </div>
      </div>
    </div>
  );
}
