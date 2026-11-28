import { api } from '@/core/api/axios';
import type { ApiMessage, ApiResponse } from '@/core/types/api.types';
import type { SignInValues, SignUpValues } from '../schemas/auth.schema';
import type { AuthUserData, User } from '../types/auth.types';

/** The user plus the backend's success message, shown in the alert. */
export interface AuthResult {
  user: User;
  message: ApiMessage;
}

export const authService = {
  async signIn(values: SignInValues): Promise<AuthResult> {
    const { data } = await api.post<ApiResponse<AuthUserData>>('/auth/signin', values);
    return { user: data.data.user, message: data.message };
  },

  async signUp(values: SignUpValues): Promise<AuthResult> {
    const { data } = await api.post<ApiResponse<AuthUserData>>('/auth/signup', values);
    return { user: data.data.user, message: data.message };
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },

  async logout(): Promise<{ message: ApiMessage }> {
    const { data } = await api.post<ApiResponse<null>>('/auth/logout');
    return { message: data.message };
  },
};
