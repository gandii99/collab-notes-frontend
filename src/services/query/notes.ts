import { useQuery } from "@tanstack/react-query";
import type { CustomError, UnwrappedReturnType } from "../../types/others";
import noteAPI from "../api/notes";

export const useGetNotesQuery = () => {
  const funk = () => noteAPI.getNotes();
  type TypeOfFunk = UnwrappedReturnType<ReturnType<typeof funk>>;

  return useQuery<TypeOfFunk, CustomError>({
    queryKey: ["notes"],
    queryFn: funk,
    refetchOnMount: "always",
  });
};

export const useGetNoteByIdQuery = ({ noteId }: { noteId?: string }) => {
  const funk = () => noteAPI.getNoteById(noteId ?? "");
  type TypeOfFunk = UnwrappedReturnType<ReturnType<typeof funk>>;

  return useQuery<TypeOfFunk, CustomError>({
    queryKey: ["notes", noteId],
    queryFn: funk,
    enabled: !!noteId,
    refetchOnMount: "always",
  });
};

export const useGetUserTagsQuery = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  const funk = () => noteAPI.getUserTags();
  type TypeOfFunk = UnwrappedReturnType<ReturnType<typeof funk>>;

  return useQuery<TypeOfFunk, CustomError>({
    queryKey: ["user-tags"],
    queryFn: funk,
    refetchOnMount: "always",
    enabled: enabled,
  });
};
