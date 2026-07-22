import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const ManageStops = () => {
    const { routeId } = useParams();
    const navigate = useNavigate();
    const [stops, setStops] = useState([]);
    const [stopName, setStopName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [orderIndex, setOrderIndex] = useState(1);
    const [error, setError] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const fetchStops = async () => {
        try {
            const res = await axios.get(`import.meta.env.VITE_API_URL/api/routes/${routeId}/stops`);
            const fetchedStops = Array.isArray(res.data) ? res.data : [];
            setStops(fetchedStops);
            setOrderIndex(fetchedStops.length + 1);
        } catch (e) {
            console.error(e);
            setStops([]);
        }
    };

    useEffect(() => {
        fetchStops();
    }, [routeId]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery) return;
        setIsSearching(true);
        setError('');
        try {
            // Using OpenStreetMap Nominatim API which works great globally without API keys
            const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            if (res.data && res.data.length > 0) {
                const bestMatch = res.data[0];
                setLatitude(bestMatch.lat);
                setLongitude(bestMatch.lon);
                if (!stopName) {
                    setStopName(bestMatch.display_name.split(',')[0]);
                }
            } else {
                setError('Address not found. Please try a different search term.');
            }
        } catch (e) {
            console.error(e);
            setError('Geocoding search failed.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        if (!stopName || !latitude || !longitude) {
            setError('Please fill out Stop Name, Latitude, and Longitude. (Tip: Use the "Search Location" button first to automatically fill these in!)');
            return;
        }

        try {
            await axios.post(`import.meta.env.VITE_API_URL/api/routes/${routeId}/stops`, {
                stopName,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                sequenceNo: parseInt(orderIndex)
            });
            setStopName('');
            setLatitude('');
            setLongitude('');
            setError(''); // Clear error on success
            fetchStops();
        } catch (e) {
            setError('Failed to add stop');
        }
    };

    const handleDelete = async (stopId) => {
        if (!window.confirm("Are you sure you want to delete this stop?")) return;
        
        try {
            await axios.delete(`import.meta.env.VITE_API_URL/api/routes/${routeId}/stops/${stopId}`);
            fetchStops();
        } catch (e) {
            console.error(e);
            setError('Failed to delete stop');
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Stops for Route #{routeId}</h2>
                <button className="btn btn-secondary" onClick={() => navigate('/admin/routes')}>Back to Routes</button>
            </div>
            
            {error && <div className="alert alert-danger mb-4 fw-bold shadow-sm">{error}</div>}

            <div className="card mb-4">
                <div className="card-body bg-light text-dark">
                    <h5 className="card-title text-primary mb-3">1. Find Coordinates</h5>
                    <form onSubmit={handleSearch} className="row g-2 align-items-center mb-4 pb-3 border-bottom">
                        <div className="col-md-9">
                            <input 
                                type="text" 
                                className="form-control border-primary" 
                                placeholder="Enter an address (e.g., Silk Board Junction, Bangalore)" 
                                value={searchQuery} 
                                onChange={e => setSearchQuery(e.target.value)} 
                            />
                        </div>
                        <div className="col-md-3">
                            <button type="submit" className="btn btn-primary w-100 fw-bold" disabled={isSearching}>
                                {isSearching ? 'Searching...' : '🔍 Search Location'}
                            </button>
                        </div>
                    </form>

                    <h5 className="card-title mb-3">2. Add New Stop</h5>
                    <form onSubmit={handleCreate} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label text-muted small fw-bold">Stop Name</label>
                            <input type="text" className="form-control" value={stopName} onChange={e => setStopName(e.target.value)} placeholder="e.g. Main Gate" />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label text-muted small fw-bold">Latitude</label>
                            <input type="number" step="any" className="form-control" value={latitude} onChange={e => setLatitude(e.target.value)} placeholder="Auto-filled" />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label text-muted small fw-bold">Longitude</label>
                            <input type="number" step="any" className="form-control" value={longitude} onChange={e => setLongitude(e.target.value)} placeholder="Auto-filled" />
                        </div>
                        <div className="col-md-1">
                            <label className="form-label text-muted small fw-bold">Order</label>
                            <input type="number" className="form-control" value={orderIndex} onChange={e => setOrderIndex(e.target.value)} />
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-primary w-100">Add Stop</button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="card">
                <div className="card-body">
                    <table className="table table-striped align-middle">
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Stop Name</th>
                                <th>Latitude</th>
                                <th>Longitude</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[...stops].sort((a, b) => a.sequenceNo - b.sequenceNo).map(stop => (
                                <tr key={stop.stopId}>
                                    <td>{stop.sequenceNo}</td>
                                    <td>{stop.stopName}</td>
                                    <td>{stop.latitude}</td>
                                    <td>{stop.longitude}</td>
                                    <td>
                                        <button 
                                            className="btn btn-sm btn-outline-danger" 
                                            onClick={() => handleDelete(stop.stopId)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {stops.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">No stops added yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageStops;
