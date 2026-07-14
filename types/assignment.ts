// types/assignment.ts
export interface FieldManagerAssignment {
  id: string;
  projectId: string;
  fieldManagerId: string;
  isActive: boolean;
  createdAt: string;
  fieldManager: {
    id: string;
    fullName: string;
    userName: string;
    isActive: boolean;
  };
}

export interface AccountManagerAssignment {
  id: string;
  projectId: string;
  accountManagerId: string;
  isActive: boolean;
  createdAt: string;
  accountManager: {
    id: string;
    fullName: string;
    userName: string;
    isActive: boolean;
  };
}

export interface ProjectAssignments {
  fieldManagers: FieldManagerAssignment[];
  accountManagers: AccountManagerAssignment[];
}
