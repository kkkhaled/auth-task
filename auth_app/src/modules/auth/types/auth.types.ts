/** User as returned by the backend (the password is never sent). */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

/** Token pair issued by the backend. Only handled server-side. */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/** Backend `data` of signup and signin. */
export interface BackendAuthData extends AuthTokens {
  user: User;
}

/** What the Next.js route handlers return to the browser for signup and signin. */
export interface AuthUserData {
  user: User;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** True once the initial session check has finished. */
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}
