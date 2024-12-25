export interface UserInfo {
  success: boolean;
  payload: {
    accessToken: string;
    refreshToken: string;
    user: {
      role: string;
      createdAt: string;
      email: string;
      updatedAt: string;
      firstName: string;
      lastName: string;
      id: string;
    };
  };
  error: '';
}
