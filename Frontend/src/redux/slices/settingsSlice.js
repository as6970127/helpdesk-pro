import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  compactMode: false,
  emailNotifications: true,
  ticketNotifications: true,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setSettings: (state, action) => {
      state.compactMode = action.payload.compactMode;
      state.emailNotifications = action.payload.emailNotifications;
      state.ticketNotifications = action.payload.ticketNotifications;
    },

    updateSetting: (state, action) => {
      const { key, value } = action.payload;

      state[key] = value;
    },

    resetSettings: (state) => {
      state.compactMode = false;
      state.emailNotifications = true;
      state.ticketNotifications = true;
    },
  },
});

export const { setSettings, updateSetting, resetSettings } =
  settingsSlice.actions;

export default settingsSlice.reducer;
