---
name: redux-api-flow
description: Guidelines and examples for creating and using Redux Thunks for API calls.
---

# Redux API Flow

When adding new API interactions in this project, strictly follow this pattern:

## 1. Create a Client API Service
Define the raw `axios` logic in `services/client/`.

```typescript
// services/client/exampleApi.ts
import axios from 'axios';

export const getExampleData = async () => {
  try {
    const response = await axios.get('/api/example');
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Failed to fetch example data');
  }
};
```

## 2. Create an Async Thunk in the Slice
Wrap the service call in a `createAsyncThunk` and handle loading states in `extraReducers`.

```typescript
// store/exampleSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getExampleData } from '../services/client/exampleApi';

export const fetchExampleAsync = createAsyncThunk(
  'example/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await getExampleData();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);
// ... handle pending/fulfilled/rejected in extraReducers
```

## 3. Dispatch from Component
Use `AppDispatch` from the store and unwrap the promise if you need to catch errors locally.

```tsx
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { fetchExampleAsync } from '../../store/exampleSlice';

export default function ExampleComponent() {
  const dispatch = useDispatch<AppDispatch>();

  const loadData = async () => {
    try {
      await dispatch(fetchExampleAsync()).unwrap();
    } catch (error) {
      console.error(error);
    }
  };
  // ...
}
```
