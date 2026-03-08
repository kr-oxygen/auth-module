import { useFetch } from '../../hooks/useFetch';
import { useFetchConfig } from './useFetchConfig';
import type {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  User,
  LoginResponse,
} from './auth.types';

const AUTH_RESOURCE = '/auth';

export function useAuthProvider() {
  const config = useFetchConfig();
  const fetch = useFetch(config);

  const registerApi = async (dto: RegisterDto): Promise<User> => {
    return fetch.post<User>(`${AUTH_RESOURCE}/register`, { body: dto });
  };

  const loginApi = async (dto: LoginDto): Promise<LoginResponse> => {
    return fetch.post<LoginResponse>(`${AUTH_RESOURCE}/login`, { body: dto });
  };

  const forgotPasswordApi = async (dto: ForgotPasswordDto): Promise<void> => {
    await fetch.post<void>(`${AUTH_RESOURCE}/forgot-password`, { body: dto });
  };

  const resetPasswordApi = async (dto: ResetPasswordDto): Promise<void> => {
    await fetch.post<void>(`${AUTH_RESOURCE}/reset-password`, { body: dto });
  };

  const meApi = async (): Promise<User> => {
    return fetch.get<User>(`${AUTH_RESOURCE}/me`);
  };

  const logoutApi = async (): Promise<void> => {
    await fetch.post<void>(`${AUTH_RESOURCE}/logout`);
  };

  return {
    registerApi,
    loginApi,
    forgotPasswordApi,
    resetPasswordApi,
    meApi,
    logoutApi,
  };
}
