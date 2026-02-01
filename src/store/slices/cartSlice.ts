import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface CartState {
  items: CartItem[];
  totalAmount: number;
  itemCount: number;
}

const initialState: CartState = {
  items: [],
  totalAmount: 0,
  itemCount: 0,
};

const calculateTotals = (items: CartItem[]) => {
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { totalAmount, itemCount };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Add item to cart
    addToCart: (state, action: PayloadAction<Omit<CartItem, 'id'>>) => {
      const existingItem = state.items.find((item) => item.productId === action.payload.productId);

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push({
          id: `${action.payload.productId}-${Date.now()}`,
          ...action.payload,
        });
      }

      const totals = calculateTotals(state.items);
      state.totalAmount = totals.totalAmount;
      state.itemCount = totals.itemCount;
    },

    // Remove item from cart
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);

      const totals = calculateTotals(state.items);
      state.totalAmount = totals.totalAmount;
      state.itemCount = totals.itemCount;
    },

    // Update item quantity
    updateItemQuantity: (
      state,
      action: PayloadAction<{ itemId: string; quantity: number }>
    ) => {
      const item = state.items.find((item) => item.id === action.payload.itemId);

      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter((item) => item.id !== action.payload.itemId);
        } else {
          item.quantity = action.payload.quantity;
        }
      }

      const totals = calculateTotals(state.items);
      state.totalAmount = totals.totalAmount;
      state.itemCount = totals.itemCount;
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.itemCount = 0;
    },

    // Apply discount
    applyDiscount: (state, action: PayloadAction<number>) => {
      state.totalAmount -= action.payload;
    },

    // Get cart items
    getCartItems: (state) => {
      return state.items;
    },
  },
});

export const { addToCart, removeFromCart, updateItemQuantity, clearCart, applyDiscount, getCartItems } =
  cartSlice.actions;
export default cartSlice.reducer;
