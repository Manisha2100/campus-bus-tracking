import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManageDrivers = () => {
    const [drivers, setDrivers] = useState([]);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchDrivers = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/drivers`);
            setDrivers(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/users`, {
                email,
                name,
                passwordHash: password,
                role: 'DRIVER'
            });
            setEmail('');
            setName('');
            setPassword('');
            fetchDrivers();
        } catch (e) {
            setError('Failed to create driver');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this driver?')) return;
        try {
            await axios.delete(`import.meta.env.VITE_API_URL/api/users/${id}`);
            fetchDrivers();
        } catch (e) {
            console.error(e);
            alert('Failed to delete driver');
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Drivers</h2>
                <button className="btn btn-secondary" onClick={() => navigate('/admin')}>Back to Dashboard</button>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="card-title">Register New Driver</h5>
                    <form onSubmit={handleCreate} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label">Full Name</label>
                            <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Password</label>
                            <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-primary w-100">Create Driver</button>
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
                                <th>Email</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {drivers.map(driver => (
                                <tr key={driver.userId}>
                                    <td>{driver.userId}</td>
                                    <td>{driver.name}</td>
                                    <td>{driver.email}</td>
                                    <td>{new Date(driver.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(driver.userId)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            {drivers.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">No drivers found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageDrivers;
