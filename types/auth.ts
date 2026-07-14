export type LoginPayload = {
  userName: string;
  passcode: string;
};

export type RegisterPayload = {
  fullName: string;
  companyName: string;
  userName: string;
  email: string;
  phone: string;
  passcode: string;
};

export type AuthUser = {
  id: string;
  fullName: string;
  userName: string;
  role: string;
  superAdmin?: {
    id: string;
    fullName: string;
  };
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type RegisterResponse = {
  id: string;
  fullName: string;
  companyName: string;
  userName: string;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
};
