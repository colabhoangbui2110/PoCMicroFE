import React, { useState, useEffect, Suspense } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import './index.css';

function ProductsApp() {
  const [cartItems, setCartItems] = useState([]);
  const [eventBus, setEventBus] = useState(null);
  const [sharedState, setSharedState] = useState(null);

  useEffect(() => {
    // Access global services from container
    if (window.EventBus) {
      setEventBus(window.EventBus);
    }
    
    if (window.SharedState) {
      setSharedState(window.SharedState);
      
      // Get initial cart state
      const initialCart = window.SharedState.get('cart') || [];
      setCartItems(initialCart);
      
      // Subscribe to cart changes
      window.SharedState.subscribe('cart', (newCart) => {
        setCartItems(newCart || []);
      });
    }
  }, []);

  const addToCart = (product) => {
    const existingItem = cartItems.find(item => item.id === product.id);
    let newCartItems;
    
    if (existingItem) {
      newCartItems = cartItems.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCartItems = [...cartItems, { ...product, quantity: 1 }];
    }
    
    setCartItems(newCartItems);
    
    // Update shared state
    if (sharedState) {
      sharedState.set('cart', newCartItems);
    }
    
    // Publish event
    if (eventBus) {
      eventBus.publish('CART_ITEM_ADDED', {
        product,
        cartItems: newCartItems,
        source: 'products-mfe'
      });
    }
  };

  const removeFromCart = (productId) => {
    const newCartItems = cartItems.filter(item => item.id !== productId);
    setCartItems(newCartItems);
    
    // Update shared state
    if (sharedState) {
      sharedState.set('cart', newCartItems);
    }
    
    // Publish event
    if (eventBus) {
      eventBus.publish('CART_ITEM_REMOVED', {
        productId,
        cartItems: newCartItems,
        source: 'products-mfe'
      });
    }
  };

  const updateCartItemQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    const newCartItems = cartItems.map(item =>
      item.id === productId
        ? { ...item, quantity }
        : item
    );
    
    setCartItems(newCartItems);
    
    // Update shared state
    if (sharedState) {
      sharedState.set('cart', newCartItems);
    }
    
    // Publish event
    if (eventBus) {
      eventBus.publish('CART_ITEM_UPDATED', {
        productId,
        quantity,
        cartItems: newCartItems,
        source: 'products-mfe'
      });
    }
  };

  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <ProductProvider>
      <div className="products-app">
        <Suspense fallback={<div className="loading-spinner">Loading...</div>}>
          <Routes>
            <Route 
              path="/" 
              element={
                <ProductList 
                  onAddToCart={addToCart}
                  onNavigate={handleNavigate}
                  cartItems={cartItems}
                />
              } 
            />
            <Route 
              path="/product/:id" 
              element={
                <ProductDetail 
                  onAddToCart={addToCart}
                  onNavigate={handleNavigate}
                  cartItems={cartItems}
                />
              } 
            />
            <Route 
              path="/cart" 
              element={
                <Cart 
                  cartItems={cartItems}
                  onRemoveFromCart={removeFromCart}
                  onUpdateQuantity={updateCartItemQuantity}
                  onNavigate={handleNavigate}
                />
              } 
            />
          </Routes>
        </Suspense>
      </div>
    </ProductProvider>
  );
}

export default ProductsApp;