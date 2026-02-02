import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard } from 'lucide-react'
import styles from './Layout.module.css'
import clsx from 'clsx'

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <span>AL</span>
          </div>
          <h1 className={styles.logoText}>Activity Log</h1>
        </div>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => clsx(styles.navLink, isActive && styles.activeLink)}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        <div className="container">{children}</div>
      </main>
    </div>
  )
}
