import { useState } from 'react';
import { ArrowLeft, ShoppingCart, Trash2 } from '../components/Icons';
import { useCart } from '../context/CartContext';
import { bookingAPI } from '../services/api';
import '../styles/CartPage.css';

function CartPage({ onNavigate }) {
  const { cartItems, removeFromCart, clearCart, editBookingId, initialPurpose, initialClubName } = useCart();
  const [purpose, setPurpose] = useState(initialPurpose || '');
  const [clubName, setClubName] = useState(initialClubName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Group items by room name, then date string for display
  const groupedByRoom = cartItems.reduce((acc, item) => {
    if (!acc[item.roomName]) {
      acc[item.roomName] = {};
    }
    const dateStr = item.dateStr;
    if (!acc[item.roomName][dateStr]) {
      acc[item.roomName][dateStr] = [];
    }
    acc[item.roomName][dateStr].push(item);

    // Sort items by time within each date bucket
    acc[item.roomName][dateStr].sort((a, b) => {
      // Simple comparison of time strings (e.g. "9:00 AM" vs "2:00 PM")
      // A robust implementation would parse time, but consistent format "H:MM AM/PM" allows limited string sort
      // Better: sort by the time index or explicit time value if available.
      return new Date(`1970/01/01 ${a.timeStr}`) - new Date(`1970/01/01 ${b.timeStr}`);
    });

    return acc;
  }, {});

  const handleSubmit = async () => {
    if (!purpose.trim()) {
      alert('Please enter a purpose for booking');
      return;
    }

    if (cartItems.length === 0) {
      alert('Cart is empty');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const bookingData = {
        purpose: purpose.trim(),
        clubName: clubName.trim() || null,
        slots: cartItems.map(item => ({
          roomId: item.roomId,
          roomName: item.roomName,
          date: item.dateStr,
          time: item.time,
          timeDisplay: item.timeStr
        }))
      };

      if (editBookingId) {
        await bookingAPI.updateBooking(editBookingId, bookingData);
        alert('Booking updated successfully!');
      } else {
        await bookingAPI.createBooking(bookingData);
        alert('Booking request submitted successfully! Waiting for admin approval.');
      }

      clearCart();
      setPurpose('');
      setClubName('');
      onNavigate(editBookingId ? 'my-bookings' : 'home'); // Go to bookings if editing, home if new
    } catch (err) {
      setError(err.message);
      alert('Error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="cart-page">
      <header className="cart-header">
        <button className="btn-back" onClick={() => onNavigate('availability')}>
          <ArrowLeft />
          <span>Back to Availability</span>
        </button>
        <h1>
          <ShoppingCart />
          {editBookingId ? `Modify Booking #${editBookingId}` : `Booking Cart (${cartItems.length})`}
        </h1>
        <div className="header-spacer"></div>
      </header>

      <div className="cart-content">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingCart size={64} />
            <h2>Your cart is empty</h2>
            <p>Select time slots from the availability calendar to add them here.</p>
            <button className="btn-primary" onClick={() => onNavigate('availability')}>
              Browse Availability
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              <h2>Selected Slots</h2>
              {Object.entries(groupedByRoom).map(([roomName, dateGroups]) => (
                <div key={roomName} className="room-group">
                  <h3>{roomName}</h3>
                  <div className="dates-list">
                    {Object.entries(dateGroups).map(([dateStr, slots]) => (
                      <div key={dateStr} className="date-group">
                        <div className="date-header">
                          <span className="date">{new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="time-slots">
                          {slots.map((item) => (
                            <div key={item.id} className="time-slot">
                              <span className="time">{item.timeStr}</span>
                              <button
                                className="btn-remove-small"
                                onClick={() => removeFromCart(item.id)}
                                title="Remove"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="booking-form">
              <h2>Booking Details</h2>
              {error && <div className="error-message">{error}</div>}

              <div className="form-group">
                <label htmlFor="clubName">Club/Organization Name (Optional)</label>
                <input
                  id="clubName"
                  type="text"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder="e.g., Coding Club, Drama Society"
                />
              </div>

              <div className="form-group">
                <label htmlFor="purpose">Purpose *</label>
                <textarea
                  id="purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Describe the purpose of your booking..."
                  rows="4"
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  className="btn-secondary"
                  onClick={clearCart}
                  disabled={isSubmitting}
                >
                  Clear Cart
                </button>
                <button
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={isSubmitting || !purpose.trim()}
                >
                  {isSubmitting ? 'Submitting...' : editBookingId ? 'Update Booking' : 'Submit Booking Request'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CartPage;
