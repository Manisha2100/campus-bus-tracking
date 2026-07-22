import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManageRoutes = () => {
    const [routes, setRoutes] = useState([]);
    const [routeName, setRouteName] = useState('');
    const [startPoint, setStartPoint] = useState('');
    const [endPoint, setEndPoint] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchRoutes = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/routes`);
            setRoutes(Array.isArray(res.data) ? res.data : []);
        } catch (e) {
            console.error(e);
            setRoutes([]);
        }
    };

    useEffect(() => {
        fetchRoutes();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/routes`, {
                routeName,
                startPoint,
                endPoint
            });
            setRouteName('');
            setStartPoint('');
            setEndPoint('');
            fetchRoutes();
        } catch (e) {
            setError('Failed to create route');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this route?')) return;
        try {
            await axios.delete(`import.meta.env.VITE_API_URL/api/routes/${id}`);
            fetchRoutes();
        } catch (e) {
            console.error(e);
            alert('Failed to delete route');
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Routes</h2>
                <button className="btn btn-secondary" onClick={() => navigate('/admin')}>Back to Dashboard</button>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="card-title">Create New Route</h5>
                    <form onSubmit={handleCreate} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label">Route Name</label>
                            <input type="text" className="form-control" value={routeName} onChange={e => setRouteName(e.target.value)} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Start Point</label>
                            <input type="text" className="form-control" value={startPoint} onChange={e => setStartPoint(e.target.value)} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">End Point</label>
                            <input type="text" className="form-control" value={endPoint} onChange={e => setEndPoint(e.target.value)} required />
                        </div>
                        <div className="col-md-3">
                            <button type="submit" className="btn btn-primary w-100">Create Route</button>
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
                                <th>Name</th>
                                <th>Start Point</th>
                                <th>End Point</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {routes.map(route => (
                                <tr key={route.routeId}>
                                    <td>{route.routeId}</td>
                                    <td>{route.routeName}</td>
                                    <td>{route.startPoint}</td>
                                    <td>{route.endPoint}</td>
                                    <td>
                                        <button className="btn btn-sm btn-info me-2 text-white" onClick={() => navigate(`/admin/routes/${route.routeId}/stops`)}>Manage Stops</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(route.routeId)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            {routes.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">No routes found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageRoutes;
