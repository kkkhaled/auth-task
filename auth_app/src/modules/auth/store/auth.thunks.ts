import { createAsyncThunk } from '@reduxjs/toolkit';
import { ERROR_MESSAGES } from '@/core/errors/error-messages';
import { getApiError } from '@/core/errors/get-api-error';
import { notifyError, notifyInfo, notifySuccess } from '@/core/notifications/notifications.slice';
import type { ApiError } from '@/core/types/api.types';
import type { SignInValues, SignUpValues } from '../schemas/auth.schema';
import { authService } from '../services/auth.service';
import type { User } from '../types/auth.types';

type ThunkConfig = { rejectValue: ApiError };

/**
 * The thunks show the success and failure alerts, so every caller gets the
 * same messages. Forms only add field-level errors on top.
 */
export const signIn = createAsyncThunk<User, SignInValues, ThunkConfig>(
  'auth/signIn',
  async (values, { dispatch, rejectWithValue }) => {
    try {
      const { user, message } = await authService.signIn(values);
      dispatch(notifySuccess(message.english));
      return user;
    } catch (error) {
      const apiError = getApiError(error);
      dispatch(notifyError(apiError.message));
      return rejectWithValue(apiError);
    }
  },
);

export const signUp = createAsyncThunk<User, SignUpValues, ThunkConfig>(
  'auth/signUp',
  async (values, { dispatch, rejectWithValue }) => {
    try {
      const { user, message } = await authService.signUp(values);
      dispatch(notifySuccess(message.english));
      return user;
    } catch (error) {
      const apiError = getApiError(error);
      dispatch(notifyError(apiError.message));
      return rejectWithValue(apiError);
    }
  },
);

/**
 * Restores the session on page load. A 401 just means "not signed in", so it
 * is silent; other failures (backend down, network) are explained.
 */
export const getCurrentUser = createAsyncThunk<User, void, ThunkConfig>(
  'auth/getCurrentUser',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      return await authService.getCurrentUser();
    } catch (error) {
      const apiError = getApiError(error);
      if (apiError.status !== 401) dispatch(notifyError(apiError.message));
      return rejectWithValue(apiError);
    }
  },
);

/** Always ends signed out locally, even if the request fails. */
export const logout = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try {
    const { message } = await authService.logout();
    dispatch(notifySuccess(message.english));
  } catch {
    // The cookies may still be set, but the local state is reset by the slice.
    dispatch(notifyInfo(ERROR_MESSAGES.signedOutLocally.english));
  }
});
