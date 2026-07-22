import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMap, FiShield, FiClock, FiSmartphone } from 'react-icons/fi';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="hero-section">
            <div className="hero-bg-glow"></div>
            
            <div className="hero-content animate-fade-in">
                <div className="d-flex align-items-center justify-content-center mb-4">
                    <div className="bg-primary rounded p-3 me-3 d-flex align-items-center justify-content-center shadow-lg" style={{ width: '64px', height: '64px' }}>
                        <FiMap size={32} color="white" />
                    </div>
                    <h1 className="mb-0 fw-bold" style={{ fontSize: '2.5rem', letterSpacing: '-1px' }}>CampusBus</h1>
                </div>
                
                <h1 className="hero-title">
                    Next-Generation <br />
                    <span className="text-gradient">Campus Transit Tracking</span>
                </h1>
                
                <p className="hero-subtitle">
                    Experience seamless campus commutes with real-time bus tracking, instant ETA predictions, and interactive live maps. Built for students, optimized for drivers.
                </p>
                
                <div className="d-flex gap-3 justify-content-center mb-5">
                    <button onClick={() => navigate('/login')} className="btn-primary-custom" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
                        Access Portal
                    </button>
                    <button onClick={() => navigate('/login')} className="btn-secondary-custom" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
                        Admin Login
                    </button>
                </div>

                <div className="row mt-5 pt-4 text-start">
                    <div className="col-md-4 mb-4">
                        <div className="glass-card h-100">
                            <FiClock size={28} className="text-secondary mb-3" />
                            <h4 className="text-white mb-2">Real-Time ETAs</h4>
                            <p className="text-muted mb-0">Never miss a bus again. Get live arrival predictions updated every second.</p>
                        </div>
                    </div>
                    <div className="col-md-4 mb-4">
                        <div className="glass-card h-100">
                            <FiShield size={28} className="text-primary mb-3" />
                            <h4 className="text-white mb-2">Secure Roles</h4>
                            <p className="text-muted mb-0">Role-based access control ensuring data privacy for drivers and admins.</p>
                        </div>
                    </div>
                    <div className="col-md-4 mb-4">
                        <div className="glass-card h-100">
                            <FiSmartphone size={28} className="text-info mb-3" />
                            <h4 className="text-white mb-2">Mobile Ready</h4>
                            <p className="text-muted mb-0">Track your bus on the go with our fully responsive dashboard experience.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
