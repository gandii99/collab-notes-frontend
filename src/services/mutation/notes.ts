import { useMutation, useQueryClient } from "@tanstack/react-query";
import noteAPI from "../api/notes";
import type { CustomError } from "../../types/others";

import type {
  CreateNoteRequestType,
  CreateShareNoteRequestType,
  CreateUserTagRequestType,
  ToggleUserNoteTagRequestType,
  UpdateUserTagRequestType,
} from "../../types/note";

export const useCreateNoteMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateNoteRequestType) => noteAPI.createNote(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useCreateShareNoteMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateShareNoteRequestType) =>
      noteAPI.createShareNote(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useDeleteNoteMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: string) => noteAPI.deleteNote(noteId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useDeleteShareNoteMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, userId }: { noteId: string; userId: number }) =>
      noteAPI.deleteShareNote({ noteId, userId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useToggleUserNoteTagMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ToggleUserNoteTagRequestType) =>
      noteAPI.toggleUserNoteTag(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useToggleFavoriteNoteMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: string) => noteAPI.toggleFavoriteNote(noteId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};

export const useCreateUserTagMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateUserTagRequestType) => noteAPI.createUserTag(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["user-tags"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};
export const useUpdateUserTagMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: CustomError) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateUserTagRequestType) => noteAPI.updateUserTag(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["user-tags"],
      });

      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: CustomError) => {
      if (onError) {
        onError(error);
      }
    },
  });
};
