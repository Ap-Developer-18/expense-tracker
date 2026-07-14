// types/field-manager.ts
export interface FieldManager {
  id: string;
  fullName: string;
  userName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  superAdminId: string;
}

export interface FieldManagerFormValues {
  fullName: string;
  userName: string;
  passcode: string;
}
