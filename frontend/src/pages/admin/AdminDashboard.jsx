import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
    const [buses, setBuses] = useState([]);
    const navigate = useNavigate();
    
    // Placeholder data for Chart.js
    const data = {
        labels: ['Route A', 'Route B', 'Route C', 'Route D'],
        datasets: [
            {
                label: 'Completed Trips This Week',
                data: [12, 19, 3, 5],
                backgroundColor: 'rgba(79, 70, 229, 0.5)',
                borderColor: 'rgba(79, 70, 229, 1)',
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: 'rgba(255, 255, 255, 0.7)' }
            }
        },
        scales: {
            x: { ticks: { color: 'rgba(255, 255, 255, 0.7)' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
            y: { ticks: { color: 'rgba(255, 255, 255, 0.7)' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
        }
    };

    useEffect(() => {
        // Fetch fleet status
        axios.get(`${import.meta.env.VITE_API_URL}/api/buses`)
            .then(res => setBuses(res.data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="animate-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-5 pb-3 border-bottom" style={{ borderColor: 'var(--glass-border) !important' }}>
                <div>
                    <h2 className="fw-bold mb-1">Admin Dashboard</h2>
                    <p className="text-muted mb-0">Overview of the campus transit system</p>
                </div>
                <div className="bg-primary rounded px-3 py-2 text-white fw-bold shadow">
                    Active
                </div>
            </div>

            <div className="row mb-5">
                <div className="col-md-3 mb-4">
                    <div className="glass-card h-100">
                        <h6 className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Total Drivers</h6>
                        <h2 className="fw-bold text-white mb-0">12</h2>
                    </div>
                </div>
                <div className="col-md-3 mb-4">
                    <div className="glass-card h-100">
                        <h6 className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Active Routes</h6>
                        <h2 className="fw-bold text-white mb-0">4</h2>
                    </div>
                </div>
                <div className="col-md-3 mb-4">
                    <div className="glass-card h-100">
                        <h6 className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Active Buses</h6>
                        <h2 className="fw-bold text-white mb-0">{buses.length || 3}</h2>
                    </div>
                </div>
                <div className="col-md-3 mb-4">
                    <div className="glass-card h-100">
                        <h6 className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>System Health</h6>
                        <h2 className="fw-bold text-success mb-0">100%</h2>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-md-8 mb-4">
                    <div className="glass-card h-100">
                        <h4 className="mb-4 text-white">Weekly Ridership Activity</h4>
                        <div style={{ height: '300px' }}>
                            <Bar data={data} options={options} />
                        </div>
                    </div>
                </div>
                <div className="col-md-4 mb-4">
                    <div className="glass-card h-100">
                        <h4 className="mb-4 text-white">Quick Actions</h4>
                        <p className="text-muted">Use the sidebar navigation to manage system entities.</p>
                        <div className="alert mt-4" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10B981' }}>
                            All management tools have been seamlessly integrated into the left sidebar for a better experience.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
