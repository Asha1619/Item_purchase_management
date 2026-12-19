import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Table from '../components/Table.jsx';
import { deleteItem, getItems, updateItem } from '../services/itemService.js';
import { getItemTypes } from '../services/itemTypeService.js';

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

function availability(stock) {
  return Number(stock) > 0 ? 'In Stock' : 'Out of Stock';
}

export default function Items() {
  const [items, setItems] = useState([]);
  const [types, setTypes] = useState([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [itemsData, typesData] = await Promise.all([
        getItems(),
        getItemTypes().catch(() => []),
      ]);
      setItems(Array.isArray(itemsData) ? itemsData : []);
      setTypes(Array.isArray(typesData) ? typesData : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery = !q || String(item.name || '').toLowerCase().includes(q);
      const matchesType = !typeFilter || String(item.item_type_id) === String(typeFilter);
      const isActive = item.active === 1 || item.active === true;
      const matchesStatus = !statusFilter || (statusFilter === 'active' ? isActive : !isActive);
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [items, query, typeFilter, statusFilter]);

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete "${row.name}"? Allowed only if it has no purchase history.`)) return;
    setError('');
    setMessage('');
    try {
      await deleteItem(row.id);
      setMessage('Item deleted.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete item.');
    }
  };

  const handleToggleActive = async (row) => {
    setError('');
    setMessage('');
    try {
      const nextActive = !(row.active === 1 || row.active === true);
      await updateItem(row.id, {
        name: row.name,
        item_type_id: row.item_type_id,
        purchase_date: toDateInput(row.purchase_date),
        stock_available: row.stock_available ?? 0,
        active: nextActive,
      });
      setMessage(`Item ${nextActive ? 'activated' : 'deactivated'}.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update item status.');
    }
  };

  const columns = [
    { key: 'id', header: 'Item ID' },
    { key: 'item_code', header: 'Item Code', render: (r) => r.item_code || '-' },
    {
      key: 'name',
      header: 'Name',
      render: (r) => <Link className="link" to={`/items/${r.id}`}>{r.name}</Link>,
    },
    { key: 'type_name', header: 'Type', render: (r) => r.type_name || '-' },
    { key: 'purchase_date', header: 'Purchase Date', render: (r) => fmtDate(r.purchase_date) },
    { key: 'stock_available', header: 'Current Stock', render: (r) => r.stock_available ?? 0 },
    { key: 'cost_price', header: 'Cost Price', render: (r) => Number(r.cost_price || 0).toFixed(2) },
    {
      key: 'availability',
      header: 'Availability',
      render: (r) => {
        const label = availability(r.stock_available ?? 0);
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
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isActive = row.active === 1 || row.active === true;
        return (
          <div className="table-actions">
            <Link className="btn btn-sm" to={`/items/${row.id}`}>View</Link>
            <Link className="btn btn-sm" to={`/items/${row.id}/edit`}>Update</Link>
            <button className="btn btn-sm" onClick={() => handleToggleActive(row)}>
              {isActive ? 'Deactivate' : 'Activate'}
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row)}>Delete</button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Items"
        subtitle="Manage item master (stock, status, and details)."
        action={<Link className="btn btn-primary" to="/items/add">Add Item</Link>}
      />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="panel">
        <div className="filters">
          <input
            className="input"
            placeholder="Search by item name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.type_name}</option>)}
          </select>
          <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="panel">
        {loading ? <p className="muted">Loading...</p> : <Table columns={columns} rows={filtered} rowKey="id" />}
      </div>
    </div>
  );
}
