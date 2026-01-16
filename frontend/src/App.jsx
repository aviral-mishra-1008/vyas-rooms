import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AvailabilityPage from './pages/AvailabilityPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import MyBookingsPage from './pages/MyBookingsPage';
import CartPage from './pages/CartPage';
import { CartProvider } from './context/CartContext';
import { userService } from './services/api';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [refreshAvailability, setRefreshAvailability] = useState(0);
  const [navigationState, setNavigationState] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const token = userService.getToken();
    const userData = userService.getUserData();
    if (token && userData) {
      setIsAuthenticated(true);
      setCurrentUser(userData);
    }
  }, []);

  const handleNavigate = (page, state = null) => {
    // Protect admin page
    if (page === 'admin' && !userService.isAdmin()) {
      alert('Access Denied: Admin privileges required');
      return;
    }

    // Protect cart page
    if (page === 'cart' && !isAuthenticated) {
      alert('Please login to access the cart');
      setCurrentPage('login');
      return;
    }

    // If navigating to availability page, trigger a refresh
    if (page === 'availability') {
      setRefreshAvailability(prev => prev + 1);
    }

    setNavigationState(state);
    setCurrentPage(page);
  };

  const handleLoginSuccess = (userData) => {
    setIsAuthenticated(true);
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    userService.logout();
    localStorage.removeItem('bookingCart'); // Clear cart from storage
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentPage('home');
  };

  return (
    <CartProvider key={isAuthenticated ? 'auth' : 'guest'}>
      <>
        {currentPage === 'home' && (
          <LandingPage
            onNavigate={handleNavigate}
            isAuthenticated={isAuthenticated}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'availability' && (
          <AvailabilityPage
            onNavigate={handleNavigate}
            refreshTrigger={refreshAvailability}
            navigationState={navigationState}
          />
        )}
        {currentPage === 'cart' && (
          <CartPage
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'login' && (
          <LoginPage
            onNavigate={handleNavigate}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        {currentPage === 'admin' && (
          <AdminPage
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'my-bookings' && (
          <MyBookingsPage
            onNavigate={handleNavigate}
          />
        )}
      </>
    </CartProvider>
  );
}

export default App;
