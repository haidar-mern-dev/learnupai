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
      organization: {
        isWhiteLabellingEnabled: boolean;
        branding: {
          logo: string;
          primaryColor: string;
        };
      };
    };
  };
  error: '';
}
