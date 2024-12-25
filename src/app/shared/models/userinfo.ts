export interface UserInfo {
  success: boolean;
  payload: {
    permissions: Array<string>;
    token: string;
    refresh: string;
    user: {
      alternative_email: string;
      _id: string;
      first_name: string;
      last_name: string;
      user_name: string;
      is_banned: false;
      is_email_verified: boolean;
      createdAt: string;
      updatedAt: string;
      __v: number;
      subscription: {
        marked_for_cancellation: boolean;
        createdAt: string;
        end_date: string;
        plan: string;
        start_date: string;
        updatedAt: string;
        _id: string;
        subscription_type: string;
      };
      profile_visibility_type: string;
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
  error: string;
}
