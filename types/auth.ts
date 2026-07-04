export interface LoginPayload {
  userName: string;
  passcode: string;
}

export interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    fullName: string;
    userName: string;
    role: string;
  };
}
