import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice.js";
import settingsReducer from "./slices/settingsSlice.js";

const store = configureStore({
  reducer: {
    auth: authReducer,
    settings: settingsReducer,
  },
});

export default store;
