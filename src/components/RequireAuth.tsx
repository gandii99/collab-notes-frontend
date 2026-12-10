import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";

const RequireAuth = () => {
  const { user } = useAuth();
  const location = useLocation();

  console.log("RequireAuth: user2 =", user);

  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return (
    <>
      <Outlet />
    </>
  );
};

export default RequireAuth;
