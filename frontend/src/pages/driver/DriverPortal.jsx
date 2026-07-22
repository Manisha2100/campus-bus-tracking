import React, { useState, useContext, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import { FiPlayCircle, FiStopCircle, FiRadio } from 'react-icons/fi';

const DriverPortal = () => {
    const { user } = useContext(AuthContext);
    const [isTripActive, setIsTripActive] = useState(false);
    const [tripId, setTripId] = useState(null);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [isSimulating, setIsSimulating] = useState(false);
    const [bus, setBus] = useState(null);
    const [error, setError] = useState('');
    
    const stompClientRef = useRef(null);
    const watchIdRef = useRef(null);
    const simulationIntervalRef = useRef(null);
    
    React.useEffect(() => {
        if (user?.id) {
            axios.get(`import.meta.env.VITE_API_URL/api/buses/driver/${user.id}`)
                .then(res => setBus(res.data))
                .catch(err => {
                    console.error("Failed to fetch assigned bus", err);
                    setError("No bus assigned to you yet. Please contact admin.");
                });
        }
    }, [user]);

    const startTrip = async () => {
        if (!bus) return;
        try {
            const res = await axios.post(`import.meta.env.VITE_API_URL/api/trips/start?busId=${bus.busId}`);
            setTripId(res.data.tripId);
            setIsTripActive(true);
            connectWebSocketAndStartTracking();
        } catch (error) {
            console.error("Failed to start trip", error);
        }
    };

    const connectWebSocketAndStartTracking = () => {
        const socket = new SockJS(`${import.meta.env.VITE_API_URL}/ws`);
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('Driver connected to WebSocket');
                startLocationTracking(stompClient);
            }
        });
        stompClient.activate();
        stompClientRef.current = stompClient;
    };

    const startLocationTracking = (stompClient) => {
        if ("geolocation" in navigator) {
            watchIdRef.current = navigator.geolocation.watchPosition(
                (position) => {
                    const loc = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        busId: bus.busId
                    };
                    setCurrentLocation(loc);
                    if (stompClient && stompClient.connected) {
                        stompClient.publish({
                            destination: `/app/location/${bus.busId}`,
                            body: JSON.stringify(loc)
                        });
                    }
                },
                (error) => console.error(error),
                { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
            );
        } else {
            alert("Geolocation is not supported by this browser.");
        }
    };

    const endTrip = async () => {
        try {
            if (tripId) {
                await axios.post(`import.meta.env.VITE_API_URL/api/trips/${tripId}/end`);
            }
            setIsTripActive(false);
            setTripId(null);
            
            if (watchIdRef.current) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
            if (simulationIntervalRef.current) {
                clearInterval(simulationIntervalRef.current);
                setIsSimulating(false);
            }
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
        } catch (error) {
            console.error("Failed to end trip", error);
        }
    };

    const [stops, setStops] = useState([]);
    const [showStopsModal, setShowStopsModal] = useState(false);
    
    React.useEffect(() => {
        if (bus?.route?.routeId) {
            axios.get(`import.meta.env.VITE_API_URL/api/routes/${bus.route.routeId}/stops`)
                .then(res => {
                    const sortedStops = res.data.sort((a, b) => a.orderIndex - b.orderIndex);
                    setStops(sortedStops);
                })
                .catch(err => console.error("Failed to fetch route stops", err));
        }
    }, [bus]);

    if (error) {
        return (
            <div className="animate-fade-in d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <div className="glass-card w-100 text-center shadow-lg" style={{ maxWidth: '500px' }}>
                    <h4 className="text-white mb-4">Driver Terminal</h4>
                    <div className="alert alert-danger">{error}</div>
                </div>
            </div>
        );
    }

    if (!bus) return <div className="text-center text-white mt-5">Loading...</div>;

    return (
        <div className="animate-fade-in d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <div className="glass-card w-100 text-center shadow-lg" style={{ maxWidth: '500px' }}>
                <h2 className="mb-2 text-white fw-bold">Driver Terminal</h2>
                <h5 className="mb-4" style={{ color: 'var(--secondary)' }}>
                    {bus.busNumber} • {bus.route?.routeName || 'Unknown Route'}
                </h5>
                
                <div className="mb-4">
                    <button className="btn btn-outline-light btn-sm px-4 rounded-pill" onClick={() => setShowStopsModal(true)}>
                        View Route Stops
                    </button>
                </div>
                
                <div className="mb-5">
                    <div className="d-inline-flex align-items-center justify-content-center mb-3 rounded-circle" 
                        style={{ 
                            width: '100px', height: '100px', 
                            backgroundColor: isTripActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: isTripActive ? '#10B981' : '#EF4444'
                        }}>
                        <FiRadio size={48} className={isTripActive ? 'animate-fade-in' : ''} />
                    </div>
                    <h5 className="text-white">Status: 
                        {isTripActive ? <span className="text-success ms-2 fw-bold">BROADCASTING</span> : <span className="text-danger ms-2 fw-bold">OFFLINE</span>}
                    </h5>
                </div>
                
                {!isTripActive ? (
                    <button className="btn-primary-custom btn-lg w-100 py-3 d-flex align-items-center justify-content-center fs-5" onClick={startTrip}>
                        <FiPlayCircle className="me-2" size={24} /> Start Route
                    </button>
                ) : (
                    <button className="btn btn-danger btn-lg w-100 py-3 d-flex align-items-center justify-content-center fs-5 border-0 shadow" onClick={endTrip} style={{ background: '#EF4444' }}>
                        <FiStopCircle className="me-2" size={24} /> End Route
                    </button>
                )}

                {isTripActive && (
                    <div className="mt-3">
                        <button 
                            className={`btn btn-sm ${isSimulating ? 'btn-warning' : 'btn-outline-info'} w-100`}
                            onClick={() => {
                                if (isSimulating) {
                                    clearInterval(simulationIntervalRef.current);
                                    setIsSimulating(false);
                                } else {
                                    setIsSimulating(true);
                                    let lat = 40.7128;
                                    let lng = -74.0060;
                                    simulationIntervalRef.current = setInterval(() => {
                                        lat += (Math.random() - 0.5) * 0.001;
                                        lng += (Math.random() - 0.5) * 0.001;
                                        const loc = { latitude: lat, longitude: lng, busId: bus.busId };
                                        setCurrentLocation(loc);
                                        if (stompClientRef.current && stompClientRef.current.connected) {
                                            stompClientRef.current.publish({
                                                destination: `/app/location/${bus.busId}`,
                                                body: JSON.stringify(loc)
                                            });
                                        }
                                    }, 2000);
                                }
                            }}
                        >
                            {isSimulating ? 'Stop Simulation' : 'Simulate GPS Movement'}
                        </button>
                    </div>
                )}

                {currentLocation && isTripActive && (
                    <div className="mt-4 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}>
                        <small className="text-muted d-block mb-2 text-uppercase fw-bold">Live GPS Telemetry</small>
                        <div className="d-flex justify-content-around text-white font-monospace">
                            <div><span className="text-muted">LAT:</span> {currentLocation.latitude.toFixed(6)}</div>
                            <div><span className="text-muted">LNG:</span> {currentLocation.longitude.toFixed(6)}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Stops Modal */}
            {showStopsModal && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1050 }}>
                    <div className="glass-card shadow-lg p-4" style={{ width: '90%', maxWidth: '400px', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2" style={{ borderColor: 'var(--glass-border) !important' }}>
                            <h4 className="text-white mb-0">Route Stops</h4>
                            <button className="btn-close btn-close-white" onClick={() => setShowStopsModal(false)}></button>
                        </div>
                        
                        {stops.length === 0 ? (
                            <div className="text-muted text-center py-4">No stops configured for this route.</div>
                        ) : (
                            <ul className="list-group list-group-flush bg-transparent">
                                {stops.map((stop, index) => (
                                    <li key={stop.stopId} className="list-group-item bg-transparent text-white border-0 px-0 d-flex align-items-center mb-2">
                                        <div className="rounded-circle bg-primary text-white d-flex justify-content-center align-items-center me-3 shadow" style={{ width: '28px', height: '28px', fontSize: '12px', flexShrink: 0 }}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <div className="fw-bold" style={{ fontSize: '15px' }}>{stop.stopName}</div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>{stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}</div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DriverPortal;
