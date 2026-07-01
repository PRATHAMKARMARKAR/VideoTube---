import { createSlice } from "@reduxjs/toolkit";

const THEME_KEY = "vt_theme";

// Load persisted theme (runs once on module init — safe here, outside reducer)
const savedTheme = localStorage.getItem(THEME_KEY) || "dark";

// Apply the theme to the DOM — called from ThemeApplier component via useEffect,
// NOT inside a reducer (side effects in reducers are forbidden in Redux/Immer).
export function applyThemeToDom(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

const themeSlice = createSlice({
  name: "theme",
  initialState: { current: savedTheme },
  reducers: {
    // Pure state update only — DOM side effect handled by ThemeApplier
    setTheme(state, action) {
      state.current = action.payload;
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
