import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/item-types', label: 'Item Types' },
  { to: '/items', label: 'Items' },
  { to: '/purchases', label: 'Purchases' },
  { to: '/purchases/create', label: 'Create Purchase' },
  { to: '/stock', label: 'Stock' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
