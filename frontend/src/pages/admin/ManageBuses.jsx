import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManageBuses = () => {
    const [buses, setBuses] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [drivers, setDrivers] = useState([]);
    
    const [busNumber, setBusNumber] = useState('');
    const [capacity, setCapacity] = useState('');
    const [driverId, setDriverId] = useState('');
    const [routeId, setRouteId] = useState('');
    
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const [busesRes, routesRes, driversRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}/api/buses`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/routes`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/drivers`)
            ]);
            setBuses(busesRes.data);
            setRoutes(routesRes.data);
            setDrivers(driversRes.data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/buses`, {
                busNumber,
                capacity: parseInt(capacity, 10),
                driver: { userId: parseInt(driverId, 10) },
                route: { routeId: parseInt(routeId, 10) }
            });
            setBusNumber('');
            setCapacity('');
            setDriverId('');
            setRouteId('');
            fetchData();
        } catch (e) {
            setError('Failed to create bus');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this bus?')) return;
        try {
            await axios.delete(`import.meta.env.VITE_API_URL/api/buses/${id}`);
            fetchData();
        } catch (e) {
            console.error(e);
            alert('Failed to delete bus');
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Buses</h2>
                <button className="btn btn-secondary" onClick={() => navigate('/admin')}>Back to Dashboard</button>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="card-title">Register New Bus</h5>
                    <form onSubmit={handleCreate} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label">Bus Number</label>
                            <input type="text" className="form-control" value={busNumber} onChange={e => setBusNumber(e.target.value)} required placeholder="e.g. CAMPUS-01" />
                        </div>
                        <div className="col-md-2">
                            <label className="form-label">Capacity</label>
                            <input type="number" className="form-control" value={capacity} onChange={e => setCapacity(e.target.value)} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Driver</label>
                            <select className="form-select" value={driverId} onChange={e => setDriverId(e.target.value)} required>
                                <option value="">Select Driver...</option>
                                {drivers.map(d => (
                                    <option key={d.userId} value={d.userId}>{d.name} ({d.email})</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-2">
                            <label className="form-label">Route</label>
                            <select className="form-select" value={routeId} onChange={e => setRouteId(e.target.value)} required>
                                <option value="">Select Route...</option>
                                {routes.map(r => (
                                    <option key={r.routeId} value={r.routeId}>{r.routeName}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-primary w-100">Add Bus</button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="card">
                <div className="card-body">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Bus Number</th>
                                <th>Capacity</th>
                                <th>Driver</th>
                                <th>Route</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {buses.map(bus => (
                                <tr key={bus.busId}>
                                    <td>{bus.busId}</td>
                                    <td>{bus.busNumber}</td>
                                    <td>{bus.capacity}</td>
                                    <td>{bus.driver?.name}</td>
                                    <td>{bus.route?.routeName}</td>
                                    <td>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(bus.busId)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            {buses.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted">No buses found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageBuses;
