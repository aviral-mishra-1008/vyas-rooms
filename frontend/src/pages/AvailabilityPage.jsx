import { useState, useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar as CalendarIcon, ShoppingCart } from '../components/Icons';
import { availabilityAPI, roomAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import '../styles/AvailabilityPage.css';

const TIME_SLOTS = [
  '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM',
  '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'
];

function AvailabilityPage({ onNavigate, refreshTrigger, navigationState }) {
  const { cartItems, addMultipleToCart, isInCart, cartCount, removeFromCart, editBookingId } = useCart();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [filterType, setFilterType] = useState('ALL');
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [scheduleData, setScheduleData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Local selection state (before adding to cart)
  const [localSelection, setLocalSelection] = useState([]);
  const [focusedCell, setFocusedCell] = useState({ dateIdx: 0, timeIdx: 0 });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. Fetch Rooms on Mount
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const roomList = await roomAPI.getAll();
        setRooms(roomList);
      } catch (err) {
        console.error('Failed to load rooms:', err);
        setError('Failed to load room list.');
      }
    };
    fetchRooms();
  }, []);

  // 2. Fetch Schedule when room/week changes
  useEffect(() => {
    fetchSchedule();
    // Clear local selection when room or week changes
    setLocalSelection([]);
  }, [currentWeekStart, selectedRoom, refreshTrigger]);

  // 3. Auto-select room from navigation state (Dashboard Click)
  useEffect(() => {
    if (navigationState?.roomId && rooms.length > 0) {
      const room = rooms.find(r => r.name === navigationState.roomId || r.id === navigationState.roomId);
      if (room) {
        setSelectedRoom(room);
      }
    }
  }, [navigationState, rooms]);

  // 4. Auto-select room if cart has items (Edit Mode UX)
  useEffect(() => {
    if (!selectedRoom && cartItems.length > 0 && rooms.length > 0) {
      const firstItem = cartItems[0];
      const room = rooms.find(r => r.id === firstItem.roomId);
      if (room) {
        setSelectedRoom(room);
        const itemDate = new Date(firstItem.dateStr);
        if (itemDate > new Date()) {
          setCurrentWeekStart(itemDate);
        }
      }
    }
  }, [cartItems, rooms]);

  // Re-fetch schedule when component becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && selectedRoom) {
        console.log('Page visible, refreshing schedule...');
        fetchSchedule();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [selectedRoom, currentWeekStart]);

  const fetchSchedule = async () => {
    if (!selectedRoom) {
      setScheduleData([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching schedule for room:', selectedRoom.id, 'date:', currentWeekStart);
      const data = await availabilityAPI.getSchedule(currentWeekStart, selectedRoom.id);
      console.log('Received data:', data);
      if (!data || data.length === 0) {
        // Just empty schedule, not necessarily an error, but let's be safe
      }
      setScheduleData(data);
    } catch (error) {
      console.error('Failed to load schedule:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getSlotStatus = (dateIndex, timeIndex) => {
    if (!scheduleData[dateIndex]) return { status: 'unknown', pendingRequests: [], bookedBy: null };

    const daySchedule = scheduleData[dateIndex];
    if (!daySchedule.slots[timeIndex]) return { status: 'unknown', pendingRequests: [], bookedBy: null };

    const slot = daySchedule.slots[timeIndex];
    return {
      status: slot.status,
      bookedBy: slot.bookedBy || null,
      pendingRequests: slot.pendingRequests || [],
      requests: (slot.pendingRequests || []).length,
      reason: slot.reason || null
    };
  };

  const getWeekDates = () => {
    const dates = [];
    const start = new Date(currentWeekStart);
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const handlePreviousWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(currentWeekStart.getDate() - 7);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (newDate >= today) {
      setCurrentWeekStart(newDate);
    }
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(newDate);
  };

  const handleDateJump = () => {
    const dateInput = prompt('Enter date (YYYY-MM-DD):');
    if (dateInput) {
      const newDate = new Date(dateInput);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (!isNaN(newDate.getTime()) && newDate >= today) {
        setCurrentWeekStart(newDate);
      } else if (newDate < today) {
        alert('Cannot select a date in the past!');
      }
    }
  };

  const filteredRooms = rooms.filter(room =>
    filterType === 'ALL' || room.type === filterType
  );

  const weekDates = getWeekDates();

  // Check if slot is in local selection
  const isLocallySelected = (dateIdx, timeIdx) => {
    return localSelection.some(s => s.dateIdx === dateIdx && s.timeIdx === timeIdx);
  };

  // Toggle local selection
  const toggleLocalSelection = (dateIdx, timeIdx, dateStr, time, date) => {
    const exists = isLocallySelected(dateIdx, timeIdx);

    if (exists) {
      setLocalSelection(localSelection.filter(s => !(s.dateIdx === dateIdx && s.timeIdx === timeIdx)));
    } else {
      setLocalSelection([...localSelection, {
        dateIdx,
        timeIdx,
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        date: date,
        dateStr: dateStr,
        time: time,
        timeStr: time
      }]);
    }
  };

  // Add all local selections to cart
  const handleAddToCart = () => {
    if (localSelection.length === 0) return;
    addMultipleToCart(localSelection);
    setLocalSelection([]);
  };

  // Get summary of local selection
  const getSelectionSummary = () => {
    if (localSelection.length === 0) return '';
    const dateGroups = {};
    localSelection.forEach(slot => {
      if (!dateGroups[slot.dateStr]) {
        dateGroups[slot.dateStr] = [];
      }
      dateGroups[slot.dateStr].push(slot.time);
    });

    const parts = Object.entries(dateGroups).map(([dateStr, times]) => {
      const dateObj = new Date(dateStr);
      const dateDisplay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const timeRanges = times.join(', ');
      return `${dateDisplay}: ${timeRanges}`;
    });

    return `${selectedRoom.name} - ${parts.join(' | ')}`;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedRoom || scheduleData.length === 0) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();

        let { dateIdx, timeIdx } = focusedCell;

        switch (e.key) {
          case 'ArrowLeft': timeIdx = Math.max(0, timeIdx - 1); break;
          case 'ArrowRight': timeIdx = Math.min(TIME_SLOTS.length - 1, timeIdx + 1); break;
          case 'ArrowUp': dateIdx = Math.max(0, dateIdx - 1); break;
          case 'ArrowDown': dateIdx = Math.min(6, dateIdx + 1); break;
        }

        setFocusedCell({ dateIdx, timeIdx });

        // Only toggle selection if Shift is pressed
        if (e.shiftKey) {
          const slot = getSlotStatus(dateIdx, timeIdx);
          if (slot.status === 'available') {
            const date = weekDates[dateIdx];
            const dateStr = date.toISOString().split('T')[0];
            const time = TIME_SLOTS[timeIdx];
            const inCart = selectedRoom && isInCart(selectedRoom.id, dateStr, time);
            if (!inCart) {
              toggleLocalSelection(dateIdx, timeIdx, dateStr, time, date);
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRoom, scheduleData, focusedCell, localSelection, weekDates]);

  return (
    <div className="availability-page">
      <header className="availability-header">
        <button className="btn-back" onClick={() => onNavigate('home')}>
          <ArrowLeft />
          <span>Back</span>
        </button>
        <h1>Check Availability</h1>
        <button className="btn-cart" onClick={() => onNavigate('cart')}>
          <ShoppingCart />
          <span>Cart</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </header>

      <div className="availability-content">
        {/* Room Selection */}
        <aside className="room-selector">
          <div className="filter-section">
            <h3>Room Type</h3>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filterType === 'ALL' ? 'active' : ''}`}
                onClick={() => setFilterType('ALL')}
              >
                All Rooms
              </button>
              <button
                className={`filter-btn ${filterType === 'GS' ? 'active' : ''}`}
                onClick={() => setFilterType('GS')}
              >
                GS Rooms
              </button>
              <button
                className={`filter-btn ${filterType === 'NHLC' ? 'active' : ''}`}
                onClick={() => setFilterType('NHLC')}
              >
                NHLC Rooms
              </button>
            </div>
          </div>

          <div className="room-list">
            <h3>Select Room</h3>
            {filteredRooms.map(room => (
              <button
                key={room.id}
                className={`room-btn ${selectedRoom?.id === room.id ? 'selected' : ''}`}
                onClick={() => setSelectedRoom(room)}
              >
                {room.name}
              </button>
            ))}
          </div>

          <div className="legend">
            <h3>Legend</h3>
            <div className="legend-item">
              <span className="legend-color available"></span>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <span className="legend-color occupied"></span>
              <span>Class Schedule</span>
            </div>
            <div className="legend-item">
              <span className="legend-color maintenance"></span>
              <span>Maintenance/Unavailable</span>
            </div>
            <div className="legend-item">
              <span className="legend-color blocked"></span>
              <span>Blocked</span>
            </div>
            <div className="legend-item">
              <span className="legend-color pending"></span>
              <span>Pending</span>
            </div>
          </div>
        </aside>

        {/* Calendar View */}
        <main className="calendar-section">
          {!selectedRoom ? (
            <div className="empty-state">
              <CalendarIcon size={64} />
              <h2>Select a room to view availability</h2>
              <p>Choose a room from the left panel to see its booking calendar</p>
            </div>
          ) : (
            <>
              <div className="calendar-controls">
                <button className="nav-btn" onClick={handlePreviousWeek}>
                  <ChevronLeft />
                </button>
                <div className="week-info">
                  <h2>{selectedRoom.name} - Weekly Schedule</h2>
                  <p>
                    {weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {' '}
                    {weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <button className="nav-btn" onClick={handleNextWeek}>
                  <ChevronRight />
                </button>
                <button className="btn-jump" onClick={handleDateJump}>
                  Jump to Date
                </button>
              </div>

              <div className="calendar-grid">
                {error && <div className="error-banner" style={{ padding: '1rem', background: '#fee2e2', color: '#dc2626', marginBottom: '1rem', borderRadius: '0.5rem' }}>{error}</div>}
                <div className="calendar-header">
                  <div className="time-header">Date / Time</div>
                  {TIME_SLOTS.map((time, idx) => (
                    <div key={idx} className="time-header-cell">
                      {time}
                    </div>
                  ))}
                </div>

                <div className="calendar-body">
                  {isLoading ? (
                    <div className="loading-state">Loading schedule...</div>
                  ) : (
                    weekDates.map((date, dateIdx) => (
                      <div key={dateIdx} className="date-row">
                        <div className="date-cell">
                          <div className="day-name">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                          <div className="date-number">{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                        </div>
                        {TIME_SLOTS.map((time, timeIdx) => {
                          const slot = getSlotStatus(dateIdx, timeIdx);
                          const dateStr = date.toISOString().split('T')[0];
                          const inCart = selectedRoom && isInCart(selectedRoom.id, dateStr, time);
                          const locallySelected = isLocallySelected(dateIdx, timeIdx);
                          const isFocused = focusedCell.dateIdx === dateIdx && focusedCell.timeIdx === timeIdx;

                          let statusClass = slot.status;
                          if (statusClass === 'occupied') statusClass = 'occupied';
                          if (statusClass === 'available') statusClass = 'available';
                          if (statusClass === 'unknown') statusClass = 'unknown';
                          if (statusClass === 'maintenance') statusClass = 'maintenance';
                          if (inCart) statusClass += ' in-cart';
                          if (locallySelected) statusClass += ' selected';
                          if (isFocused) statusClass += ' focused';

                          const handleSlotClick = () => {
                            if (inCart) {
                              const itemId = `${selectedRoom.id}-${dateStr}-${time}`;
                              removeFromCart(itemId);
                              return;
                            }
                            if (slot.status !== 'available') return;
                            setFocusedCell({ dateIdx, timeIdx });
                            toggleLocalSelection(dateIdx, timeIdx, dateStr, time, date);
                          };

                          let tooltipText = '';
                          if (inCart) tooltipText = 'Click to Remove';
                          else if (locallySelected) tooltipText = 'Click to deselect';
                          else if (slot.status === 'occupied') tooltipText = 'Class Schedule';
                          else if (slot.status === 'maintenance') tooltipText = `Unavailable: ${slot.reason || 'Maintenance'}`;
                          else if (slot.status === 'pending') {
                            const requests = slot.pendingRequests || [];
                            tooltipText = `Pending Requests (${requests.length}):\n` +
                              requests.map(req => `• ${req.facultyName} (${req.facultyEmail})\n  Purpose: ${req.purpose}${req.clubName ? `\n  Club: ${req.clubName}` : ''}`).join('\n');
                          } else if (slot.status === 'blocked') {
                            if (slot.bookedBy) {
                              tooltipText = `Booked by: ${slot.bookedBy.facultyName}\nPurpose: ${slot.bookedBy.purpose}${slot.bookedBy.clubName ? `\nClub: ${slot.bookedBy.clubName}` : ''}`;
                            } else {
                              tooltipText = 'Blocked';
                            }
                          } else {
                            tooltipText = 'Click to select, or use Arrow keys to navigate and Shift+Arrow to select';
                          }

                          return (
                            <div
                              key={timeIdx}
                              className={`slot-cell ${statusClass}`}
                              onClick={handleSlotClick}
                              title={tooltipText}
                            >
                              {slot.status === 'pending' && (
                                <span className="request-count">{slot.requests}</span>
                              )}
                              {(locallySelected || inCart) && <span className="checkmark">✓</span>}
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {localSelection.length > 0 && (
                <div className="add-to-cart-section">
                  <div className="selection-summary">
                    <strong>Selected ({localSelection.length}):</strong> {getSelectionSummary()}
                  </div>
                  <div className="cart-actions">
                    <button className="btn-clear" onClick={() => setLocalSelection([])}>
                      Clear Selection
                    </button>
                    <button className="btn-add-to-cart" onClick={handleAddToCart}>
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>
                  </div>
                </div>
              )}

              {/* Modify Mode Footer */}
              {editBookingId && (
                <div className="modification-footer" style={{
                  position: 'fixed',
                  bottom: '0',
                  left: '0',
                  right: '0',
                  backgroundColor: '#333',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  zIndex: 1000,
                  borderTop: '2px solid #ff4d00',
                  boxShadow: '0 -4px 10px rgba(0,0,0,0.3)'
                }}>
                  <div style={{ color: 'white' }}>
                    <strong>Modifying Booking #{editBookingId}</strong>
                    <span style={{ marginLeft: '1rem', color: '#aaa', fontSize: '0.9rem' }}>
                      {cartCount} slots in update draft
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      onClick={() => {
                        if (localSelection.length > 0) {
                          addMultipleToCart(localSelection);
                          setLocalSelection([]);
                        }
                        onNavigate('cart');
                      }}
                      style={{
                        backgroundColor: '#ff4d00',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem 1.5rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <ShoppingCart size={18} />
                      Review & Update
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Slot Details Modal */}
      {selectedSlot && (
        <div className="modal-overlay" onClick={() => setSelectedSlot(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Slot Details</h3>
            <div className="modal-info">
              <p><strong>Room:</strong> {selectedRoom.name}</p>
              <p><strong>Date:</strong> {selectedSlot.date.toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}</p>
              <p><strong>Time:</strong> {selectedSlot.time}</p>
              <p><strong>Status:</strong>
                <span className={`status-badge ${selectedSlot.status}`}>
                  {selectedSlot.status.toUpperCase()}
                </span>
              </p>
              {selectedSlot.bookedBy && (
                <p><strong>Booked by:</strong> {selectedSlot.bookedBy}</p>
              )}
            </div>
            <button className="btn-close" onClick={() => setSelectedSlot(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvailabilityPage;
