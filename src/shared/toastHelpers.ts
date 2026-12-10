import type { NavigateFunction } from "react-router-dom";
import { toast } from "react-toastify";

const toastSuccess = (
  message: string,
  url?: string,
  navigation?: NavigateFunction,
) => {
  toast.success(message, {});
  if (url && navigation) {
    navigation(url);
  }
};

const toastError = (_error: Error, message: string) => {
  toast.error(message);
};

export { toastSuccess, toastError };
