import { Role, RoleGuard } from "@/auth";
import OfficeAdminScreen from "@/modules/office-admin/office-admin-screen";
import OfficeAdminProjectDetail from "./projects/[id]";

const OfficeAdmin = () => {
  return (
    <>
      <RoleGuard roles={[Role.SUPER_ADMIN]}>
        <OfficeAdminScreen />
      </RoleGuard>
      <RoleGuard roles={[Role.OFFICE_ADMIN]}>
        <OfficeAdminProjectDetail />
      </RoleGuard>
    </>
  );
};

export default OfficeAdmin;
