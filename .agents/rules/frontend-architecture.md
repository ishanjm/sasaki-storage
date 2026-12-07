---
description: Rules for frontend architectural patterns regarding API calls and state management.
---

# Frontend Architecture Rules

1. **No Direct API Calls in Components**: 
   - Never use `fetch`, `axios`, or similar tools directly inside `.tsx` or `.ts` files inside the `app/` or `components/` directories.
   
2. **Dedicated Service Layer**: 
   - All API interactions must be defined in the `services/client/` directory (e.g., `services/client/userApi.ts`).
   - Use `axios` for all frontend HTTP requests instead of `fetch`.
   
3. **Redux Thunks**: 
   - Services must ONLY be called from within Redux Thunks (`createAsyncThunk`) defined in the `store/` slices.
   
4. **Component Data Access**: 
   - Frontend components must access state via `useSelector` and trigger API calls exclusively by dispatching Redux thunks using `useDispatch<AppDispatch>()`.
