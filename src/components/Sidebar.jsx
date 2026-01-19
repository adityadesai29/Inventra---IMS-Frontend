// src/components/Sidebar.jsx
import React from 'react'
import { NavLink } from 'react-router-dom'

const navConfig = {
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/products', label: 'Products' },
    { to: '/users', label: 'Users' },
    { to: '/suppliers', label: 'Suppliers' },
    { to: '/orders', label: 'Orders' },
    { to: '/sales', label: 'Sales' },
    { to: '/reports', label: 'Reports' },
  ],
  STAFF: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/products', label: 'Products' },
    { to: '/orders', label: 'Orders' },
    { to: '/sales', label: 'Sales' },
  ],
}

function Sidebar({ role = 'STAFF' }) {
  const navItems = navConfig[role] || navConfig.STAFF

  return (
    <aside className="w-64 min-h-screen bg-white text-gray-900 shadow-md sticky top-0">
      <div className="px-6 py-6 flex flex-col h-full">
        {/* Menu headline */}
        <div className="mb-4">
          <h2 className="px-4 text-lg font-semibold text-blue-700 tracking-wide">
            Menu
          </h2>
        </div>

        <nav className="flex-1 mt-2">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-2 rounded-md text-sm font-medium transition duration-200 ease-out transform ` +
                    (isActive
                      ? 'bg-blue-700 text-white shadow scale-105' // Active = header blue
                      : 'text-gray-700 hover:bg-blue-100 hover:text-blue-700 hover:scale-105') // Hover = lighter blue
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 text-xs text-gray-500">v1.0</div>
      </div>
    </aside>
  )
}

export default Sidebar