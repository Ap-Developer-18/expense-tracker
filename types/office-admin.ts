export interface OfficeAdmin {
  id: string;
  fullName: string;
  userName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  superAdminId: string;
}

export interface OfficeAdminFormValues {
  fullName: string;
  userName: string;
  passcode: string;
}
