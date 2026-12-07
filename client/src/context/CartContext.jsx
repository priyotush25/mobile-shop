import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const load = () => {
  try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
};
const limit = (qty, stock) => Math.max(1, Math.min(qty, stock, 10));

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(items)); }, [items]);

  const add = (m) =>
    setItems((list) => {
      const found = list.find((i) => i.id === m._id);
      if (found) {
        return list.map((i) => (i.id === m._id ? { ...i, qty: limit(i.qty + 1, m.stock), stock: m.stock } : i));
      }
      return [...list, { id: m._id, name: m.name, image: m.image, price: m.finalPrice, stock: m.stock, qty: 1 }];
    });
  const setQty = (id, qty) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: limit(qty, i.stock) } : i)));
  const remove = (id) => setItems((list) => list.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, total }}>
      {children}
    </CartContext.Provider>
  );
}
