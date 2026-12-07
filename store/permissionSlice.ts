import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { PermissionItem } from '@/types/permission';

interface PermissionState {
  permissions: PermissionItem[];
  loading: boolean;
  error: string | null;
}

const initialState: PermissionState = {
  permissions: [],
  loading: false,
  error: null,
};

export const fetchPermissionsAsync = createAsyncThunk(
  'permissions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/permissions');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch permissions');
      return data.permissions as PermissionItem[];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const permissionSlice = createSlice({
  name: 'permissions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPermissionsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPermissionsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.permissions = action.payload;
      })
      .addCase(fetchPermissionsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default permissionSlice.reducer;
