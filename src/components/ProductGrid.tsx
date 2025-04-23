'use client';

import React from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {useShoppingCart} from '@/components/ShoppingCartContext';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

const products: Product[] = [
  {
    id: 1,
    name: 'Classic Aviator',
    description: 'Timeless aviator sunglasses with a modern twist.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1576772931253-62d55dee6365?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80',
  },
  {
    id: 2,
    name: 'Sporty Wraparound',
    description: 'Durable wraparound sunglasses for active lifestyles.',
    price: 99.99,
    imageUrl: 'https://images.unsplash.com/photo-1603434257304-47fa38e79204?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80',
  },
  {
    id: 3,
    name: 'Vintage Round',
    description: 'Retro round sunglasses for a classic look.',
    price: 119.99,
    imageUrl: 'https://images.unsplash.com/photo-1517292049291-20ffb1993ba9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=987&q=80',
  },
  {
    id: 4,
    name: 'Modern Square',
    description: 'Contemporary square sunglasses for a bold statement.',
    price: 149.99,
    imageUrl: 'https://images.unsplash.com/photo-1507518715365-8726fa749443?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2069&q=80',
  },
  {
    id: 5,
    name: 'Cat-Eye Sunglasses',
    description: 'Elegant cat-eye sunglasses for a touch of glamour.',
    price: 139.99,
    imageUrl: 'https://images.unsplash.com/photo-1619129752735-c1e98c8d4423?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80',
  },
  {
    id: 6,
    name: 'Oversized Sunglasses',
    description: 'Stylish oversized sunglasses for maximum coverage.',
    price: 109.99,
    imageUrl: 'https://images.unsplash.com/photo-1541736304444-2e440549c984?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80',
  },
];

const ProductGrid: React.FC = () => {
  const {addItem} = useShoppingCart();

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <Card key={product.id}>
          <CardHeader>
            <CardTitle>{product.name}</CardTitle>
            <CardDescription>{product.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-48 object-cover rounded-md mb-4"
            />
            <div className="flex items-center justify-between">
              <span>Price: ${product.price.toFixed(2)}</span>
              <Button onClick={() => handleAddToCart(product)}>Add to Cart</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProductGrid;
