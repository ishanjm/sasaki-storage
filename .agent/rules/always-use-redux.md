# Always Use Redux for State Management

- All shared, persistent, or async application state in this project MUST be managed with Redux Toolkit (`@reduxjs/toolkit`), `react-redux`, and `redux-persist`.
- Do NOT introduce React Context or `useState` for domain data, API fetching, or user preferences that belong in the Redux store.
- Always use the typed hooks `useAppDispatch` and `useAppSelector` from `@/store/hooks`.
- Place new slices in `store/<feature>Slice.ts`, register them in `store/index.ts`, and configure `redux-persist` whitelists for any state that should survive page reloads.
- Use `createAsyncThunk` for all client-to-API async operations.
