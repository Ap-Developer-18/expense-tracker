export interface AccountManager {
  id: string;
  fullName: string;
  userName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  superAdminId: string;
}

export interface AccountManagerFormValues {
  fullName: string;
  userName: string;
  passcode: string;
}
