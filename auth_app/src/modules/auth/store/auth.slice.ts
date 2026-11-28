import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { ERROR_MESSAGES } from '@/core/errors/error-messages';
import type { AuthState, User } from '../types/auth.types';
import { getCurrentUser, logout, signIn, signUp } from './auth.thunks';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitialized: false,
  isLoading: false,
  error: null,
};

function setSignedIn(state: AuthState, action: PayloadAction<User>) {
  state.user = action.payload;
  state.isAuthenticated = true;
  state.isInitialized = true;
  state.isLoading = false;
  state.error = null;
}

function setSignedOut(state: AuthState) {
  state.user = null;
  state.isAuthenticated = false;
  state.isInitialized = true;
  state.isLoading = false;
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Dispatched by the axios interceptor when the refresh token is rejected. */
    sessionExpired: setSignedOut,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCurrentUser.fulfilled, setSignedIn)
      .addCase(getCurrentUser.rejected, setSignedOut)
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        setSignedOut(state);
        state.error = null;
      })
      .addMatcher(isAnyOf(signIn.pending, signUp.pending), (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(signIn.fulfilled, signUp.fulfilled), setSignedIn)
      // The message is shown as an alert by the thunk; it is kept here as state.
      .addMatcher(isAnyOf(signIn.rejected, signUp.rejected), (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message ?? ERROR_MESSAGES.generic.english;
      });
  },
});

export const { sessionExpired } = authSlice.actions;
export default authSlice.reducer;
