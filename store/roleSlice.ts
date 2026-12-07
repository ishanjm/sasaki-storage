import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Role, CreateRoleInput, UpdateRoleInput } from '@/types/role';

interface RoleState {
  roles: Role[];
  loading: boolean;
  error: string | null;
}

const initialState: RoleState = {
  roles: [],
  loading: false,
  error: null,
};

export const fetchRolesAsync = createAsyncThunk(
  'roles/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/roles');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch roles');
      return data.roles as Role[];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createRoleAsync = createAsyncThunk(
  'roles/create',
  async (payload: CreateRoleInput, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create role');
      return data.role as Role;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateRoleAsync = createAsyncThunk(
  'roles/update',
  async ({ id, data: body }: { id: number; data: UpdateRoleInput }, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/roles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update role');
      return data.role as Role;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteRoleAsync = createAsyncThunk(
  'roles/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/roles/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete role');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const assignRolePermissionsAsync = createAsyncThunk(
  'roles/assignPermissions',
  async ({ roleId, permissionIds }: { roleId: number; permissionIds: number[] }, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/roles/${roleId}/permissions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissionIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update permissions');
      return data.role as Role;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const roleSlice = createSlice({
  name: 'roles',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRolesAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRolesAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(fetchRolesAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createRoleAsync.fulfilled, (state, action) => {
        state.roles.push({ ...action.payload, userCount: 0, permissions: [] });
      })
      .addCase(updateRoleAsync.fulfilled, (state, action) => {
        const idx = state.roles.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.roles[idx] = { ...state.roles[idx], ...action.payload };
      })
      .addCase(deleteRoleAsync.fulfilled, (state, action) => {
        state.roles = state.roles.filter((r) => r.id !== action.payload);
      })
      .addCase(assignRolePermissionsAsync.fulfilled, (state, action) => {
        const idx = state.roles.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.roles[idx] = { ...state.roles[idx], ...action.payload };
      });
  },
});

export default roleSlice.reducer;
