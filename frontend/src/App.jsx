import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import StudentPortal from './pages/student/StudentPortal';
import DriverPortal from './pages/driver/DriverPortal';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDrivers from './pages/admin/ManageDrivers';
import ManageRoutes from './pages/admin/ManageRoutes';
import ManageStops from './pages/admin/ManageStops';
import ManageBuses from './pages/admin/ManageBuses';
import LandingPage from './pages/LandingPage';
import Layout from './pages/layout/Layout';

const Login = () => {
    const { login, register, user } = useContext(AuthContext);
    const [isLogin, setIsLogin] = React.useState(true);
    
    // Form fields
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [name, setName] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [role, setRole] = React.useState('STUDENT');
    
    const [error, setError] = React.useState('');
    const [successMsg, setSuccessMsg] = React.useState('');
    const navigate = useNavigate();

    React.useEffect(() => {
        if (user) {
            const role = user.role || '';
            if (role.includes('STUDENT')) navigate('/student');
            else if (role.includes('DRIVER')) navigate('/driver');
            else if (role.includes('ADMIN')) navigate('/admin');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        try {
            if (isLogin) {
                const userData = await login(email, password);
                const role = userData.role || '';
                if (role.includes('STUDENT')) navigate('/student');
                else if (role.includes('DRIVER')) navigate('/driver');
                else if (role.includes('ADMIN')) navigate('/admin');
            } else {
                await register(name, email, password, role, phone);
                setSuccessMsg('Registration successful! Please log in.');
                setIsLogin(true);
            }
        } catch (e) {
            console.error(e);
            setError(isLogin ? 'Invalid credentials' : 'Registration failed. Email might be in use.');
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center vh-100 animate-fade-in" style={{ position: 'relative', zIndex: 10 }}>
            <div className="glass-card w-100" style={{ maxWidth: '400px' }}>
                <h3 className="text-center mb-4 text-white">{isLogin ? 'Sign In' : 'Create Account'}</h3>
                {error && <div className="alert alert-danger p-2">{error}</div>}
                {successMsg && <div className="alert alert-success p-2">{successMsg}</div>}
                
                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <>
                            <div className="mb-3">
                                <label className="form-label fw-semibold" style={{ color: '#c7d2fe' }}>👤 Enter Your Full Name</label>
                                <input type="text" className="form-control" placeholder="e.g. Rahul Sharma" value={name} onChange={(e) => setName(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold" style={{ color: '#c7d2fe' }}>📱 Enter Your Phone Number</label>
                                <input type="text" className="form-control" placeholder="e.g. 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold" style={{ color: '#c7d2fe' }}>🎓 Select Your Role</label>
                                <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                                    <option value="STUDENT">Student</option>
                                    <option value="DRIVER">Driver</option>
                                </select>
                            </div>
                        </>
                    )}
                    
                    <div className="mb-3">
                        <label className="form-label fw-semibold" style={{ color: '#c7d2fe' }}>✉️ {isLogin ? 'Your Email Address' : 'Enter Your Email Address'}</label>
                        <input type="email" className="form-control" placeholder="e.g. rahul@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-semibold" style={{ color: '#c7d2fe' }}>🔒 {isLogin ? 'Your Password' : 'Create a Password'}</label>
                        <input type="password" className="form-control" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn-primary-custom w-100">{isLogin ? 'Login' : 'Register'}</button>
                </form>
                
                <div className="text-center mt-3">
                    <button className="btn btn-link text-info text-decoration-none" onClick={() => { setIsLogin(!isLogin); setError(''); setSuccessMsg(''); }}>
                        {isLogin ? "Don't have an account? Register" : "Already have an account? Sign In"}
                    </button>
                </div>
                
                {isLogin && (
                    <div className="mt-4 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}>
                        <small className="text-muted d-block fw-bold text-uppercase mb-2" style={{ letterSpacing: '1px' }}>Test Accounts</small>
                        <div className="small text-light">
                            <div className="mb-1"><span className="badge bg-secondary me-2">STUDENT</span> student@test.com / password</div>
                            <div className="mb-1"><span className="badge bg-primary me-2">DRIVER</span> driver@test.com / password</div>
                            <div><span className="badge bg-info me-2">ADMIN</span> admin@test.com / password</div>
                        </div>
                    </div>
                )}
            </div>
            <div className="hero-bg-glow" style={{ opacity: 0.5 }}></div>
        </div>
    );
};



const PrivateRoute = ({ children, roleRequired }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    
    // Simplistic role check
    const role = user.role || '';
    if (roleRequired && !role.includes(roleRequired)) {
        return <div>Access Denied</div>;
    }
    return children;
};

function App() {
  return (
    <AuthProvider>
        <Router>
            <div className="bg-dark text-light min-vh-100">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    
                    {/* Protected Routes Wrapped in Layout */}
                    <Route element={<Layout />}>
                        <Route path="/student" element={<PrivateRoute roleRequired="STUDENT"><StudentPortal /></PrivateRoute>} />
                        <Route path="/driver" element={<PrivateRoute roleRequired="DRIVER"><DriverPortal /></PrivateRoute>} />
                        <Route path="/admin" element={<PrivateRoute roleRequired="ADMIN"><AdminDashboard /></PrivateRoute>} />
                        <Route path="/admin/drivers" element={<PrivateRoute roleRequired="ADMIN"><ManageDrivers /></PrivateRoute>} />
                        <Route path="/admin/routes" element={<PrivateRoute roleRequired="ADMIN"><ManageRoutes /></PrivateRoute>} />
                        <Route path="/admin/buses" element={<PrivateRoute roleRequired="ADMIN"><ManageBuses /></PrivateRoute>} />
                        <Route path="/admin/routes/:routeId/stops" element={<PrivateRoute roleRequired="ADMIN"><ManageStops /></PrivateRoute>} />
                    </Route>
                    
                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </Router>
    </AuthProvider>
  );
}

export default App;
