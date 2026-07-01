import { createSlice } from "@reduxjs/toolkit";

// ─── Helpers ────────────────────────────────────────────────────────────────
// Persist auth state in localStorage so a page refresh keeps the user logged in
const STORAGE_KEY = "vt_auth";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveToStorage({ isLoggedIn, user, accessToken }) {
  // ⚠️ IMPORTANT: Do NOT spread the raw Immer Proxy here.
  //   We explicitly pick the fields we need to avoid saving an empty object.
  try {
    const toSave = { isLoggedIn, user, accessToken };
    console.log("[authSlice] Saving to localStorage:", toSave);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    /* ignore quota errors */
  }
}

function clearStorage() {
  localStorage.removeItem(STORAGE_KEY);
  // Also clear legacy keys written by the old Login code
  localStorage.removeItem("vt_user");
  localStorage.removeItem("vt_token");
}

// ─── Initial State ───────────────────────────────────────────────────────────
const persisted = loadFromStorage();

const initialState = {
  isLoggedIn: persisted?.isLoggedIn ?? false,
  user: persisted?.user ?? null,       // full user object from the API
  accessToken: persisted?.accessToken ?? "", // JWT access token
};

// ─── Slice ───────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /**
     * Call this after a successful login API response.
     * payload: { user: {...}, accessToken: "..." }
     */
    login(state, action) {
      console.log("[authSlice] login action payload:", action.payload);
      state.isLoggedIn  = true;
      state.user        = action.payload.user;
      state.accessToken = action.payload.accessToken ?? "";
      // ✅ Pass fields explicitly — NOT the Proxy object
      saveToStorage({
        isLoggedIn:  true,
        user:        action.payload.user,
        accessToken: action.payload.accessToken ?? "",
      });
      console.log("[authSlice] State after login → isLoggedIn:", state.isLoggedIn, "user:", state.user);
    },

    /**
     * Call this after a successful logout API response (or on forced logout).
     * Wipes all auth state from the store and localStorage.
     */
    logout(state) {
      console.log("[authSlice] logout action dispatched");
      state.isLoggedIn  = false;
      state.user        = null;
      state.accessToken = "";
      clearStorage();
      console.log("[authSlice] State after logout → isLoggedIn:", state.isLoggedIn);
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
