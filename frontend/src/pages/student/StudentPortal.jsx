import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import L from 'leaflet';
import 'leaflet-routing-machine';
import 'leaflet-control-geocoder';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import axios from 'axios';

// Fix for default marker icon in leaflet with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ── Custom Marker Icons ──────────────────────────────────────────
const createIcon = (color, label) => L.divIcon({
    className: '',
    html: `
        <div style="
            background:${color};
            color:#fff;
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            width:36px;height:36px;
            border:3px solid #fff;
            box-shadow:0 2px 8px rgba(0,0,0,0.4);
            display:flex;align-items:center;justify-content:center;
        ">
            <span style="transform:rotate(45deg);font-size:13px;font-weight:700;">${label}</span>
        </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -38],
});

const startIcon       = createIcon('#16a34a', 'S');   // green  – first stop
const endIcon         = createIcon('#dc2626', 'E');   // red    – last stop
const destinationIcon = createIcon('#2563eb', '★');  // blue   – student's chosen stop
const busIcon = L.divIcon({
    className: '',
    html: `<div style="
        background:#7c3aed;color:#fff;border-radius:8px;
        padding:4px 6px;font-size:18px;font-weight:700;
        border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);">🚌</div>`,
    iconSize: [36, 28],
    iconAnchor: [18, 14],
    popupAnchor: [0, -16],
});

const defaultCenter = [12.9716, 77.5946]; // Bangalore

// ── Routing Machine Component ────────────────────────────────────
const RoutingMachine = ({ stops }) => {
    const map = useMap();

    useEffect(() => {
        if (!map || stops.length < 2) return;

        const waypoints = stops.map(stop => L.latLng(stop[0], stop[1]));
        const routingControl = L.Routing.control({
            waypoints,
            lineOptions: {
                styles: [{ color: '#6366f1', weight: 5, opacity: 0.85 }]
            },
            geocoder: L.Control.Geocoder.arcgis(),
            show: true,
            addWaypoints: true,
            routeWhileDragging: true,
            fitSelectedRoutes: true,
            showAlternatives: false,
            createMarker: () => null   // we draw our own markers below
        }).addTo(map);

        return () => map.removeControl(routingControl);
    }, [map, stops]);

    return null;
};

// ── Main Component ───────────────────────────────────────────────
const StudentPortal = () => {
    const { user } = useContext(AuthContext);
    const [busLocation, setBusLocation] = useState(defaultCenter);
    const [routes, setRoutes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState('');
    const [stopsData, setStopsData] = useState([]);
    const [selectedStop, setSelectedStop] = useState('');
    const [routeStops, setRouteStops] = useState([]);
    const [eta, setEta] = useState(null);
    const mapRef = useRef(null);

    // Derived: first / last / chosen stop objects
    const firstStop       = stopsData.length > 0 ? stopsData[0] : null;
    const lastStop        = stopsData.length > 1 ? stopsData[stopsData.length - 1] : null;
    const destinationStop = stopsData.find(s => String(s.stopId) === String(selectedStop)) || null;

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/api/routes`)
            .then(res => setRoutes(Array.isArray(res.data) ? res.data : []))
            .catch(err => { console.error('Error fetching routes', err); setRoutes([]); });

        // WebSocket for live bus location
        const socket = new SockJS(`${import.meta.env.VITE_API_URL}/ws`);
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                stompClient.subscribe('/topic/bus/1', (message) => {
                    if (message.body) {
                        const loc = JSON.parse(message.body);
                        const newPos = [loc.latitude, loc.longitude];
                        setBusLocation(newPos);
                        if (mapRef.current) mapRef.current.flyTo(newPos, 15);
                    }
                });
            }
        });
        stompClient.activate();
        return () => stompClient.deactivate();
    }, []);

    useEffect(() => {
        if (!selectedRoute) {
            setRouteStops([]);
            setStopsData([]);
            setSelectedStop('');
            return;
        }
        axios.get(`import.meta.env.VITE_API_URL/api/routes/${selectedRoute}/stops`)
            .then(res => {
                const fetchedStops = Array.isArray(res.data) ? res.data : [];
                const sorted = [...fetchedStops].sort((a, b) => a.sequenceNo - b.sequenceNo);
                setStopsData(sorted);
                setRouteStops(sorted.map(s => [s.latitude, s.longitude]));
                setSelectedStop('');
                setEta(null);
            })
            .catch(err => {
                console.error('Error fetching stops', err);
                setStopsData([]);
                setRouteStops([]);
                setSelectedStop('');
                setEta(null);
            });
    }, [selectedRoute]);

    const fetchEta = () => {
        if (!selectedStop) return;
        axios.get(`import.meta.env.VITE_API_URL/api/eta?busId=1&stopId=${selectedStop}&currentLat=${busLocation[0]}&currentLon=${busLocation[1]}`)
            .then(res => setEta(res.data))
            .catch(err => {
                console.error('Error fetching ETA', err);
                alert('Failed to calculate ETA. Please make sure the selected stop is valid.');
            });
    };

    return (
        <div className="position-relative animate-fade-in" style={{ height: 'calc(100vh - 80px)', margin: '-40px' }}>
            <div className="map-container w-100 h-100">
                <MapContainer
                    center={defaultCenter}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    ref={mapRef}
                    zoomControl={false}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* 🚌 Live bus marker */}
                    <Marker position={busLocation} icon={busIcon}>
                        <Popup>
                            <div className="fw-bold">Bus #1</div>
                            <div className="text-muted small">Live Tracking Active</div>
                        </Popup>
                    </Marker>

                    {/* 🟢 Starting stop marker */}
                    {firstStop && (
                        <Marker position={[firstStop.latitude, firstStop.longitude]} icon={startIcon}>
                            <Popup>
                                <div style={{ minWidth: '160px' }}>
                                    <span style={{ background:'#16a34a', color:'#fff', borderRadius:'4px', padding:'2px 8px', fontSize:'11px', fontWeight:700 }}>START</span>
                                    <div className="fw-bold mt-1">{firstStop.stopName}</div>
                                    <div className="text-muted small">Stop #{firstStop.sequenceNo}</div>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* 🔴 Ending stop marker */}
                    {lastStop && (
                        <Marker position={[lastStop.latitude, lastStop.longitude]} icon={endIcon}>
                            <Popup>
                                <div style={{ minWidth: '160px' }}>
                                    <span style={{ background:'#dc2626', color:'#fff', borderRadius:'4px', padding:'2px 8px', fontSize:'11px', fontWeight:700 }}>END</span>
                                    <div className="fw-bold mt-1">{lastStop.stopName}</div>
                                    <div className="text-muted small">Stop #{lastStop.sequenceNo}</div>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* 🔵 Student's chosen destination marker */}
                    {destinationStop &&
                     destinationStop.stopId !== firstStop?.stopId &&
                     destinationStop.stopId !== lastStop?.stopId && (
                        <Marker position={[destinationStop.latitude, destinationStop.longitude]} icon={destinationIcon}>
                            <Popup>
                                <div style={{ minWidth: '160px' }}>
                                    <span style={{ background:'#2563eb', color:'#fff', borderRadius:'4px', padding:'2px 8px', fontSize:'11px', fontWeight:700 }}>YOUR STOP</span>
                                    <div className="fw-bold mt-1">{destinationStop.stopName}</div>
                                    <div className="text-muted small">Stop #{destinationStop.sequenceNo}</div>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* Route polyline */}
                    {routeStops.length > 1 && <RoutingMachine stops={routeStops} />}
                </MapContainer>
            </div>

            {/* ── Floating Glass Controls ── */}
            <div className="position-absolute top-0 start-0 m-4 p-4 glass-card" style={{ zIndex: 1000, width: '350px' }}>
                <h4 className="fw-bold text-white mb-4">Live Tracking</h4>

                <div className="mb-3">
                    <label className="form-label text-muted small text-uppercase fw-bold">Select Route</label>
                    <select className="form-select bg-dark text-white border-secondary" value={selectedRoute} onChange={e => setSelectedRoute(e.target.value)}>
                        <option value="">-- Choose a Route --</option>
                        {routes.map(r => <option key={r.routeId} value={r.routeId}>{r.routeName}</option>)}
                    </select>
                </div>

                {selectedRoute && (
                    <div className="mb-4">
                        <label className="form-label text-muted small text-uppercase fw-bold">Select Destination</label>
                        <select className="form-select bg-dark text-white border-secondary" value={selectedStop} onChange={e => setSelectedStop(e.target.value)}>
                            <option value="">-- Choose a Stop --</option>
                            {stopsData.map(s => <option key={s.stopId} value={s.stopId}>{s.stopName}</option>)}
                        </select>
                    </div>
                )}

                <button className="btn-primary-custom w-100 mb-3" onClick={fetchEta} disabled={!selectedRoute || !selectedStop}>
                    Get Live ETA
                </button>

                {eta !== null && (
                    <div className="mt-3 p-3 rounded text-center animate-fade-in" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                        <div className="text-muted small text-uppercase fw-bold mb-1">Estimated Arrival</div>
                        <h2 className="text-success fw-bold mb-0">{eta.toFixed(0)} <span className="fs-5">mins</span></h2>
                    </div>
                )}

                {/* Map Legend */}
                {stopsData.length > 0 && (
                    <div className="mt-3 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}>
                        <div className="text-muted small text-uppercase fw-bold mb-2">Map Legend</div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <div style={{ width:14, height:14, borderRadius:'50%', background:'#16a34a', flexShrink:0 }}></div>
                            <span className="text-white small">Start — {firstStop?.stopName}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <div style={{ width:14, height:14, borderRadius:'50%', background:'#dc2626', flexShrink:0 }}></div>
                            <span className="text-white small">End — {lastStop?.stopName}</span>
                        </div>
                        {destinationStop && (
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <div style={{ width:14, height:14, borderRadius:'50%', background:'#2563eb', flexShrink:0 }}></div>
                                <span className="text-white small">Your Stop — {destinationStop.stopName}</span>
                            </div>
                        )}
                        <div className="d-flex align-items-center gap-2">
                            <span style={{ fontSize:14, lineHeight:1 }}>🚌</span>
                            <span className="text-white small">Live Bus Location</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentPortal;
