---
name: always-use-redux
description: Enforce Redux Toolkit and redux-persist for all application, async, and persistent state in this project.
---

# Always Use Redux

When adding or modifying features in this codebase:

1. **State & Async Logic**: Define state, reducers, and `createAsyncThunk` operations in `store/<feature>Slice.ts` rather than local component `useState` or `useEffect` fetch calls.
2. **Store & Persistence**: Register slices in `store/index.ts` and add any fields that should persist across reloads to the `redux-persist` `whitelist` (using the SSR-safe `createNoopStorage` fallback).
3. **Typed Hooks**: Always import `useAppDispatch` and `useAppSelector` from `@/store/hooks` in client components.
4. **Provider**: Ensure `components/ReduxProvider.tsx` wraps the app in `app/layout.tsx` with `<Provider>` and `<PersistGate>`.
