export interface UserInfo {
  success: boolean;
  payload: {
    permissions: Array<string>;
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
      preference: {
        theme: {
          name: string;
          fontFamily: string;
          fontSize: string;
        };
        language: {
          code: string;
        };
        voice: {
          code: string;
          speed: string;
        };
      };
    };
  };
  error: '';
}
