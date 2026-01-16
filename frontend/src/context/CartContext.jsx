import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  // Load cart from localStorage on mount
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('bookingCart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
      return [];
    }
  });

  // Save cart to localStorage whenever it changes
  const updateCart = (newItems) => {
    setCartItems(newItems);
    try {
      localStorage.setItem('bookingCart', JSON.stringify(newItems));
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error);
    }
  };

  const addToCart = (item) => {
    // item: { roomId, roomName, date, time, dateStr, timeStr }
    const itemKey = `${item.roomId}-${item.dateStr}-${item.time}`;

    setCartItems(prevItems => {
      // Check if already in cart
      const exists = prevItems.find(
        (i) => `${i.roomId}-${i.dateStr}-${i.time}` === itemKey
      );

      if (!exists) {
        const newItems = [...prevItems, { ...item, id: itemKey }];
        localStorage.setItem('bookingCart', JSON.stringify(newItems));
        return newItems;
      }
      return prevItems;
    });
  };

  const addMultipleToCart = (items) => {
    setCartItems(prevItems => {
      const newItems = [...prevItems];
      items.forEach(item => {
        const itemKey = `${item.roomId}-${item.dateStr}-${item.time}`;
        const exists = newItems.find(
          (i) => `${i.roomId}-${i.dateStr}-${i.time}` === itemKey
        );
        if (!exists) {
          newItems.push({ ...item, id: itemKey });
        }
      });
      localStorage.setItem('bookingCart', JSON.stringify(newItems));
      return newItems;
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems(prevItems => {
      const newItems = prevItems.filter((item) => item.id !== itemId);
      localStorage.setItem('bookingCart', JSON.stringify(newItems));
      return newItems;
    });
  };

  const isInCart = (roomId, dateStr, time) => {
    return cartItems.some(
      (item) => item.roomId === roomId && item.dateStr === dateStr && item.time === time
    );
  };

  const [editBookingId, setEditBookingId] = useState(null);
  const [initialPurpose, setInitialPurpose] = useState('');
  const [initialClubName, setInitialClubName] = useState('');

  const startEditing = (bookingId, items, purpose, clubName) => {
    setEditBookingId(bookingId);
    setInitialPurpose(purpose);
    setInitialClubName(clubName);
    updateCart(items);
  };

  const clearCart = () => {
    setCartItems([]);
    setEditBookingId(null);
    setInitialPurpose('');
    setInitialClubName('');
    localStorage.removeItem('bookingCart');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        addMultipleToCart,
        removeFromCart,
        isInCart,
        clearCart,
        cartCount: cartItems.length,
        editBookingId,
        initialPurpose,
        initialClubName,
        startEditing
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
