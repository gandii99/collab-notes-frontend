export const PermissionEnumType = {
  READ: "READ",
  WRITE: "WRITE",
  null: null,
} as const;

export type PermissionType =
  (typeof PermissionEnumType)[keyof typeof PermissionEnumType];

export interface NoteType {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  createdBy: string;
  owner: boolean;
  permission: PermissionType;
  sharedToUsers: {
    userId: number;
    email: string;
    permission: PermissionType;
  }[];
}

export interface CreateNoteRequestType {
  title: string;
  content: string;
}

export interface CreateShareNoteRequestType {
  noteId: string;
  permission: PermissionType;
  email: string;
}

export interface NoteUpdateMessageType {
  patch?: string;
  content?: string;
  title?: string;
}
