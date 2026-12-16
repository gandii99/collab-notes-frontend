import type { AxiosError } from "axios";

export interface EndpointReturnType<T> {
  data: T;
}

export type CustomError = AxiosError<{
  errorMessage: string;
  userErrorMessage: string;
}>;

export type UnwrappedReturnType<T> = T extends Promise<infer U> ? U : T;

export type MenuModeType = "EXPANDED" | "COLLAPSED" | "FLOATING";
export type MenuPreferenceType = MenuModeType | "AUTO";
