'use client';

import React from 'react';
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {useShoppingCart} from '@/components/ShoppingCartContext';
import {ScrollArea} from "@/components/ui/scroll-area";

const ShoppingCart: React.FC = () => {
  const {cartItems, removeItem} = useShoppingCart();

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.price, 0).toFixed(2);
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Shopping Cart</CardTitle>
      </CardHeader>
      <CardContent>
        {cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <>
            <ScrollArea className="h-72">
              <ul>
                {cartItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2 border-b">
                    <span>{item.name}</span>
                    <div>
                      <span>${item.price.toFixed(2)}</span>
                      <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                        Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </ScrollArea>
            <div className="mt-4 flex items-center justify-between">
              <span>Total:</span>
              <span>${calculateTotal()}</span>
            </div>
            <Button className="w-full mt-4 bg-accent text-white hover:bg-accent-foreground">
              Proceed to Checkout
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ShoppingCart;
