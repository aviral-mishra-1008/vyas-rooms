import { useState, useEffect } from 'react';
import { Sun, Moon, Calendar, LogIn, ChevronRight } from '../components/Icons';
import { dashboardAPI } from '../services/api';
import '../styles/LandingPage.css';

function LandingPage({ onNavigate, isAuthenticated, currentUser, onLogout }) {
  const [theme, setTheme] = useState('dark');
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableToday: 0,
    pendingRequests: 0,
    availableRoomNames: []
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardAPI.getStats();
        setStats({
          totalRooms: data.totalRooms,
          availableToday: data.availableToday,
          pendingRequests: data.pendingRequests,
          availableRoomNames: data.availableRoomNames || []
        });
      } catch (err) {
        console.error('Failed to load stats:', err);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleAuthAction = () => {
    if (isAuthenticated) {
      if (confirm('Are you sure you want to logout?')) {
        onLogout();
      }
    } else {
      onNavigate('login');
    }
  };

  // Dragging State
  const [cardPositions, setCardPositions] = useState({});
  const [dragId, setDragId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [wasDragged, setWasDragged] = useState(false);

  const handleMouseDown = (e, name) => {
    e.preventDefault(); // Prevent text selection
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const parentRect = card.offsetParent.getBoundingClientRect();

    setDragId(name);
    setIsDragging(true);
    setWasDragged(false);

    // Calculate offset from top-left of card
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });

    // If this is the first time dragging this card, set its initial position 
    // to its current computed position so it doesn't jump
    if (!cardPositions[name]) {
      setCardPositions(prev => ({
        ...prev,
        [name]: {
          x: rect.left - parentRect.left,
          y: rect.top - parentRect.top
        }
      }));
    }
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging || !dragId) return;

      setWasDragged(true); // Mark as dragged so click doesn't fire nav

      const parent = document.querySelector('.hero-visual');
      if (!parent) return;
      const parentRect = parent.getBoundingClientRect();

      const newX = e.clientX - parentRect.left - dragOffset.x;
      const newY = e.clientY - parentRect.top - dragOffset.y;

      setCardPositions(prev => ({
        ...prev,
        [dragId]: { x: newX, y: newY }
      }));
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        setDragId(null);
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragId, dragOffset]);

  return (
    <div className="landing-page">
      <nav className="navbar">
        <div className="nav-left">
          <img
            src="https://www.academics.mnnit.ac.in/webteam/img/logo-MNNIT.png"
            alt="MNNIT Logo"
            className="mnnit-logo"
          />
          <div className="brand">
            <h1 className="brand-title">VYAS</h1>
            <p className="brand-subtitle">Room Booking System</p>
          </div>
        </div>
        <div className="nav-right">
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
          {isAuthenticated && currentUser?.role === 'ADMIN' && (
            <button className="btn-admin" onClick={() => onNavigate('admin')}>
              <span>Admin</span>
            </button>
          )}
          {isAuthenticated && (
            <button className="btn-admin" onClick={() => onNavigate('my-bookings')} style={{ background: '#2563eb' }}>
              <span>My Bookings</span>
            </button>
          )}
          <button className="btn-login" onClick={handleAuthAction}>
            <LogIn />
            <span>{isAuthenticated ? 'Logout' : 'Login'}</span>
          </button>
        </div>
      </nav>

      <main className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h2 className="hero-title">
              Book Your Space,
              <span className="gradient-text"> Seamlessly</span>
            </h2>
            <p className="hero-description">
              Effortless room booking for MNNIT. Check availability,
              request bookings, and manage your reservations - all in one place.
            </p>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.totalRooms}</div>
                <div className="stat-label">Total Rooms</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.availableToday}</div>
                <div className="stat-label">Available Today</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.pendingRequests}</div>
                <div className="stat-label">Pending Requests</div>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => onNavigate('availability')}
            >
              <Calendar />
              <span>Check Availability</span>
              <ChevronRight />
            </button>
          </div>

          <div className="hero-visual">
            {/* Dynamic Floating Cards for available rooms */}
            {stats.availableRoomNames && stats.availableRoomNames.length > 0 ? (
              stats.availableRoomNames.slice(0, 5).map((name, index) => {
                const isDriven = cardPositions[name] !== undefined;
                const pos = cardPositions[name] || {};

                return (
                  <div
                    key={name}
                    className={`floating-card card-${index + 1}`}
                    style={{
                      animationDelay: `${index * 0.5}s`,
                      cursor: isDragging && dragId === name ? 'grabbing' : 'grab',
                      ...(isDriven ? {
                        top: pos.y,
                        left: pos.x,
                        right: 'auto',
                        bottom: 'auto',
                        transform: 'none', // Disable float animation when interacting
                        animation: 'none',
                        zIndex: 100 // Bring to front
                      } : {})
                    }}
                    onMouseDown={(e) => handleMouseDown(e, name)}
                    onClick={(e) => {
                      if (wasDragged) {
                        e.preventDefault();
                        e.stopPropagation();
                      } else {
                        onNavigate('availability', { roomId: name });
                      }
                    }}
                    title="Drag to move, Click to check availability"
                  >
                    <div className="room-badge">{name}</div>
                    <div className="status-indicator available"></div>
                  </div>
                );
              })
            ) : (
              <div className="floating-card card-1">
                <div className="room-badge">Check Busy</div>
                <div className="status-indicator occupied"></div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>© 2026 MNNIT Allahabad - VYAS - Built By Computer Coding Club</p>
      </footer>
    </div>
  );
}

export default LandingPage;
