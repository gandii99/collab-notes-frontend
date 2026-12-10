import { useContext } from "react";
import { AuthContext } from "./authContext";
// import { AuthContext } from "./authContext";

export const useAuth = () => {
  return useContext(AuthContext);
};
