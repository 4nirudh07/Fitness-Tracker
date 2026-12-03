import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import '../styles/Modules.css';

/**
 * Shared layout that keeps the Navbar visible across protected module pages.
 */
function AppLayout({ onLogout }) {
  return (
    <div className="app-shell">
      <Navbar onLogout={onLogout} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
