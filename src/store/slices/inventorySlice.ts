import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiService from '../../services/api';

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  currentStock: number;
  minimumStock: number;
  reorderPoint: number;
  unitCost: number;
  sellingPrice: number;
  lastRestockDate: string;
  location: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  quantity: number;
  reason: string;
  adjustedAt: string;
}

export interface InventoryState {
  items: InventoryItem[];
  lowStockItems: InventoryItem[];
  adjustments: StockAdjustment[];
  loading: boolean;
  error: string | null;
  totalInventoryValue: number;
}

const initialState: InventoryState = {
  items: [],
  lowStockItems: [],
  adjustments: [],
  loading: false,
  error: null,
  totalInventoryValue: 0,
};

// Async thunks
export const fetchInventory = createAsyncThunk(
  'inventory/fetchInventory',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get('/inventory');
      return response.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch inventory');
    }
  }
);

export const fetchLowStockItems = createAsyncThunk(
  'inventory/fetchLowStockItems',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get('/inventory/low-stock');
      return response.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch low stock items');
    }
  }
);

export const adjustStock = createAsyncThunk(
  'inventory/adjustStock',
  async (
    data: { productId: string; quantity: number; reason: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.post('/inventory/adjust', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to adjust stock');
    }
  }
);

export const receiveInventory = createAsyncThunk(
  'inventory/receiveInventory',
  async (
    data: { productId: string; quantity: number; cost: number; supplier?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.post('/inventory/receive', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to receive inventory');
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setMinimumStock: (state, action: PayloadAction<{ productId: string; minimumStock: number }>) => {
      const item = state.items.find((i) => i.productId === action.payload.productId);
      if (item) {
        item.minimumStock = action.payload.minimumStock;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Inventory
    builder
      .addCase(fetchInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        // Calculate total inventory value
        state.totalInventoryValue = action.payload.reduce(
          (total: number, item: InventoryItem) => total + item.currentStock * item.unitCost,
          0
        );
      })
      .addCase(fetchInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Low Stock Items
    builder
      .addCase(fetchLowStockItems.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLowStockItems.fulfilled, (state, action) => {
        state.loading = false;
        state.lowStockItems = action.payload;
      })
      .addCase(fetchLowStockItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Adjust Stock
    builder
      .addCase(adjustStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adjustStock.fulfilled, (state, action) => {
        state.loading = false;
        const adjustment = action.payload;
        const item = state.items.find((i) => i.productId === adjustment.productId);
        if (item) {
          item.currentStock = adjustment.newStock;
        }
        state.adjustments.push(adjustment);
      })
      .addCase(adjustStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Receive Inventory
    builder
      .addCase(receiveInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(receiveInventory.fulfilled, (state, action) => {
        state.loading = false;
        const received = action.payload;
        const item = state.items.find((i) => i.productId === received.productId);
        if (item) {
          item.currentStock = received.newStock;
          item.lastRestockDate = new Date().toISOString();
        }
      })
      .addCase(receiveInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setMinimumStock } = inventorySlice.actions;
export default inventorySlice.reducer;
