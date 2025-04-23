'use client';

import React, {createContext, useContext, useState} from 'react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

interface ShoppingCartContextProps {
  cartItems: Product[];
  addItem: (item: Product) => void;
  removeItem: (itemId: number) => void;
}

const ShoppingCartContext = createContext<ShoppingCartContextProps | undefined>(undefined);

export const useShoppingCart = () => {
  const context = useContext(ShoppingCartContext);
  if (!context) {
    throw new Error('useShoppingCart must be used within a ShoppingCartProvider');
  }
  return context;
};

export const ShoppingCartProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
  const [cartItems, setCartItems] = useState<Product[]>([]);

  const addItem = (item: Product) => {
    setCartItems((prevItems) => [...prevItems, item]);
  };

  const removeItem = (itemId: number) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  return (
    <ShoppingCartContext.Provider value={{cartItems, addItem, removeItem}}>
      {children}
    </ShoppingCartContext.Provider>
  );
};

