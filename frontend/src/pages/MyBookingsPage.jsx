import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Calendar, FileText } from '../components/Icons';
import { bookingAPI } from '../services/api';
import '../styles/AdminPage.css'; // Reusing admin styles for consistency

import { useCart } from '../context/CartContext';

function MyBookingsPage({ onNavigate }) {
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const { startEditing } = useCart();

    const handleWithdraw = async (bookingId) => {
        if (!confirm('Are you sure you want to withdraw this booking request? This action cannot be undone.')) return;

        try {
            await bookingAPI.withdrawBooking(bookingId);
            fetchMyBookings(); // Refresh list
        } catch (err) {
            alert('Failed to withdraw request: ' + err.message);
        }
    };

    const handleModify = (request) => {
        // Convert request slots to cart items format
        const cartItems = request.slots.map(slot => ({
            id: `${slot.roomId}-${slot.date}-${slot.timeSlot}`, // Must match cart ID format
            roomId: slot.roomId,
            roomName: slot.roomName,
            date: slot.date, // The API returns YYYY-MM-DD
            dateStr: slot.date,
            time: slot.timeSlot,
            timeStr: slot.timeSlot
        }));

        // Start edit mode in context
        startEditing(request.id, cartItems, request.purpose, request.clubName);

        // Navigate to availability
        onNavigate('availability');
    };

    useEffect(() => {
        fetchMyBookings();
    }, []);

    const fetchMyBookings = async () => {
        try {
            setIsLoading(true);
            const data = await bookingAPI.getMyRequests();
            setBookings(data);
        } catch (err) {
            setError('Failed to load your bookings: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="admin-page" style={{ paddingTop: '80px' }}>
            <header className="admin-header">
                <button className="btn-back" onClick={() => onNavigate('home')}>
                    <ArrowLeft />
                    <span>Back to Home</span>
                </button>
                <h1>My Bookings</h1>
                <div className="header-spacer"></div>
            </header>

            <div className="admin-content" style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
                {error && (
                    <div className="error-banner" style={{ padding: '1rem', background: '#fee2e2', color: '#dc2626', marginBottom: '1rem', borderRadius: '0.5rem' }}>
                        {error}
                        <button onClick={fetchMyBookings} style={{ marginLeft: '1rem', padding: '0.25rem 0.5rem' }}>Retry</button>
                    </div>
                )}

                {isLoading ? (
                    <div className="loading-state">Loading your bookings...</div>
                ) : bookings.length === 0 ? (
                    <div className="empty-state">
                        <FileText size={48} />
                        <p>You haven't made any booking requests yet.</p>
                        <button className="btn-primary" onClick={() => onNavigate('availability')} style={{ marginTop: '1rem' }}>
                            Book a Room
                        </button>
                    </div>
                ) : (
                    <div className="requests-stack">
                        {bookings.map(request => (
                            <div key={request.id} className="request-group-card" style={{
                                background: '#1a1a1a',
                                borderRadius: '12px',
                                padding: '24px',
                                marginBottom: '24px',
                                border: '1px solid #333'
                            }}>
                                <div className="group-header" style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '20px',
                                    borderBottom: '1px solid #333',
                                    paddingBottom: '16px'
                                }}>
                                    <div className="user-info">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <span className={`status-badge ${request.status === 'APPROVED' ? 'available' : request.status === 'REJECTED' || request.status === 'CANCELLED' ? 'occupied' : 'pending'}`}
                                                style={{ fontSize: '14px', padding: '4px 12px' }}>
                                                {request.status}
                                            </span>
                                            <span style={{ color: '#888', fontSize: '14px' }}>
                                                Request ID: #{request.id}
                                            </span>
                                        </div>

                                        <p style={{ margin: '12px 0 4px 0', color: '#ccc', fontSize: '16px', fontWeight: '500' }}>
                                            "{request.purpose}"
                                        </p>
                                        {request.adminNotes && (
                                            <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '8px', fontStyle: 'italic' }}>
                                                Admin Note: {request.adminNotes}
                                            </p>
                                        )}

                                        {request.status === 'PENDING' && (
                                            <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
                                                <button
                                                    onClick={() => handleModify(request)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        background: '#2563eb',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '13px'
                                                    }}
                                                >
                                                    Modify
                                                </button>
                                                <button
                                                    onClick={() => handleWithdraw(request.id)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        background: '#dc2626',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '13px'
                                                    }}
                                                >
                                                    Withdraw
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ textAlign: 'right', color: '#888', fontSize: '12px' }}>
                                        Created: {new Date(request.createdAt).toLocaleDateString()}
                                    </div>
                                </div>

                                <div className="slots-grid" style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                    gap: '16px'
                                }}>
                                    {/* Group slots by Room and Date */}
                                    {request.slots && Object.entries(request.slots.reduce((acc, slot) => {
                                        const key = `${slot.roomId}-${slot.date}`;
                                        if (!acc[key]) acc[key] = { ...slot, times: [] };
                                        acc[key].times.push(slot.timeSlot);
                                        return acc;
                                    }, {})).map(([key, group]) => {

                                        // Helper to merge time slots
                                        const processTimes = (times) => {
                                            const timeToHour = (t) => {
                                                const [time, period] = t.split(' ');
                                                let [h] = time.split(':').map(Number);
                                                if (period === 'PM' && h !== 12) h += 12;
                                                if (period === 'AM' && h === 12) h = 0;
                                                return h;
                                            };
                                            const hourToTime = (h) => {
                                                const period = h >= 12 ? 'PM' : 'AM';
                                                let displayH = h % 12 || 12;
                                                return `${displayH}:00 ${period}`;
                                            };

                                            const hours = times.map(timeToHour).sort((a, b) => a - b);
                                            const ranges = [];
                                            let start = hours[0];
                                            let prev = hours[0];

                                            for (let i = 1; i < hours.length; i++) {
                                                if (hours[i] !== prev + 1) {
                                                    ranges.push(`${hourToTime(start)} - ${hourToTime(prev + 1)}`);
                                                    start = hours[i];
                                                }
                                                prev = hours[i];
                                            }
                                            ranges.push(`${hourToTime(start)} - ${hourToTime(prev + 1)}`);
                                            return ranges.join(', ');
                                        };

                                        return (
                                            <div key={key} className="slot-card" style={{
                                                background: '#252525',
                                                padding: '16px',
                                                borderRadius: '8px',
                                                border: '1px solid #444'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                    <span style={{ fontWeight: 'bold', color: '#fff' }}>{group.roomName}</span>
                                                    <span style={{
                                                        fontSize: '12px',
                                                        padding: '2px 8px',
                                                        borderRadius: '12px',
                                                        background: group.status === 'PENDING' ? '#f59e0b20' :
                                                            group.status === 'APPROVED' ? '#10b98120' : '#ef444420',
                                                        color: group.status === 'PENDING' ? '#f59e0b' :
                                                            group.status === 'APPROVED' ? '#10b981' : '#ef4444'
                                                    }}>
                                                        {group.status}
                                                    </span>
                                                </div>
                                                <div style={{ color: '#aaa', fontSize: '14px' }}>
                                                    <div style={{ marginBottom: '4px' }}>📅 {new Date(group.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                                    <div style={{ color: '#60a5fa' }}>⏰ {processTimes(group.times)}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div >
    );
}

export default MyBookingsPage;
