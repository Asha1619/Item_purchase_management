import { NavLink } from 'react-router-dom';

const links = [
  { to: '/item-types', label: 'Item Types', end: true },
  { to: '/items', label: 'Items' },
  { to: '/purchases/create', label: 'Create Purchase' },
  { to: '/purchases', label: 'Purchases' },
  { to: '/stock', label: 'Stock / Availability' },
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
