import React, { useContext } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FiHome, FiMap, FiUsers, FiLogOut, FiSettings, FiNavigation, FiTruck } from 'react-icons/fi';

const Layout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Determine nav links based on role
    let navLinks = [];
    if (user?.role === 'ROLE_ADMIN') {
        navLinks = [
            { path: '/admin', label: 'Dashboard', icon: <FiHome /> },
            { path: '/admin/drivers', label: 'Manage Drivers', icon: <FiUsers /> },
            { path: '/admin/routes', label: 'Manage Routes', icon: <FiNavigation /> },
            { path: '/admin/buses', label: 'Manage Buses', icon: <FiTruck /> },
        ];
    } else if (user?.role === 'ROLE_DRIVER') {
        navLinks = [
            { path: '/driver', label: 'My Route', icon: <FiMap /> },
        ];
    } else if (user?.role === 'ROLE_STUDENT') {
        navLinks = [
            { path: '/student', label: 'Live Tracking', icon: <FiMap /> },
        ];
    }

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="mb-5 mt-3 d-flex align-items-center">
                    <div className="bg-primary rounded p-2 me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                        <FiNavigation size={20} color="white" />
                    </div>
                    <h4 className="mb-0 text-white fw-bold" style={{ letterSpacing: '-0.5px' }}>CampusBus</h4>
                </div>

                <div className="mb-4">
                    <small className="text-uppercase text-muted fw-bold" style={{ fontSize: '11px', letterSpacing: '1px' }}>Menu</small>
                </div>

                <nav className="d-flex flex-column flex-grow-1">
                    {navLinks.map(link => (
                        <button
                            key={link.path}
                            onClick={() => navigate(link.path)}
                            className={`btn text-start sidebar-nav-item border-0 ${location.pathname === link.path ? 'active' : ''}`}
                        >
                            <span className="sidebar-nav-icon">{link.icon}</span>
                            {link.label}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto pt-4 border-top" style={{ borderColor: 'var(--glass-border) !important' }}>
                    <div className="d-flex align-items-center mb-3 p-2 rounded" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px', fontWeight: 'bold' }}>
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="text-white fw-bold text-truncate" style={{ maxWidth: '140px', fontSize: '14px' }}>{user?.email}</div>
                            <div className="text-muted" style={{ fontSize: '12px' }}>{user?.role?.replace('ROLE_', '')}</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn w-100 text-start sidebar-nav-item text-danger border-0">
                        <span className="sidebar-nav-icon"><FiLogOut /></span>
                        Sign Out
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
