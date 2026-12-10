export interface UserType {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

// export interface SessionType {
//   user: UserType;
//   expirationDate: string;
// }

export interface CredentialsType {
  email: string;
  password: string;
}

export interface RegistrationType {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface ResponseHandlersType {
  onSuccess?: VoidFunction;
  onError?: (error: Error) => void;
}

export interface AuthContextType {
  user: UserType | null;
  isLoading: boolean;
  login: (
    args: ResponseHandlersType & { credentials: CredentialsType },
  ) => void;
  register: (
    args: ResponseHandlersType & { registrationData: RegistrationType },
  ) => void;
  changePassword: (args: ResponseHandlersType & { password: string }) => void;
  logout: (args?: ResponseHandlersType) => void;
}
