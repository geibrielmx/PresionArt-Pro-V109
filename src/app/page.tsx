import React from 'react';
import ProductGrid from '@/components/ProductGrid';
import ShoppingCart from '@/components/ShoppingCart';
import ContactForm from '@/components/ContactForm';
import {ShoppingCartProvider} from '@/components/ShoppingCartContext';

export default function Home() {
  return (
    <ShoppingCartProvider>
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-4">Welcome to SunShade Shop</h1>
        <ProductGrid />
        <ShoppingCart />
        <ContactForm />
      </main>
    </ShoppingCartProvider>
  );
}
