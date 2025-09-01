import React, { createContext, useContext, useState, useEffect } from 'react';

const ProductContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

// Mock product data
const mockProducts = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 99.99,
    description: 'High-quality wireless headphones with noise cancellation',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20wireless%20headphones%20product%20photography%20white%20background%20professional%20lighting&image_size=square',
    category: 'Electronics',
    stock: 15,
    rating: 4.5,
    reviews: 128
  },
  {
    id: 2,
    name: 'Smart Watch',
    price: 249.99,
    description: 'Feature-rich smartwatch with health monitoring',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20smartwatch%20product%20photography%20white%20background%20professional%20lighting&image_size=square',
    category: 'Electronics',
    stock: 8,
    rating: 4.3,
    reviews: 89
  },
  {
    id: 3,
    name: 'Laptop Stand',
    price: 49.99,
    description: 'Ergonomic aluminum laptop stand for better posture',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=aluminum%20laptop%20stand%20product%20photography%20white%20background%20professional%20lighting&image_size=square',
    category: 'Accessories',
    stock: 25,
    rating: 4.7,
    reviews: 203
  },
  {
    id: 4,
    name: 'Wireless Mouse',
    price: 29.99,
    description: 'Precision wireless mouse with ergonomic design',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20computer%20mouse%20product%20photography%20white%20background%20professional%20lighting&image_size=square',
    category: 'Accessories',
    stock: 32,
    rating: 4.2,
    reviews: 156
  },
  {
    id: 5,
    name: 'USB-C Hub',
    price: 79.99,
    description: 'Multi-port USB-C hub with 4K HDMI output',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=USB-C%20hub%20adapter%20product%20photography%20white%20background%20professional%20lighting&image_size=square',
    category: 'Accessories',
    stock: 18,
    rating: 4.4,
    reviews: 94
  }
];

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(mockProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    priceRange: [0, 500],
    sortBy: 'name'
  });

  const getProductById = (id) => {
    return products.find(product => product.id === parseInt(id));
  };

  const getFilteredProducts = () => {
    let filtered = [...products];

    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }

    // Filter by price range
    filtered = filtered.filter(product => 
      product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
    );

    // Sort products
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const updateStock = (productId, newStock) => {
    setProducts(prev => 
      prev.map(product => 
        product.id === productId 
          ? { ...product, stock: newStock }
          : product
      )
    );
  };

  const value = {
    products,
    loading,
    error,
    filters,
    getProductById,
    getFilteredProducts,
    updateFilters,
    updateStock
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};