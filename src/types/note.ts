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
  favorite: boolean;
  tags: UserTagType[];
}

export interface CreateNoteRequestType {
  title: string;
  content: string;
}
export interface CreateUserTagRequestType {
  name: string;
  textColor: string;
  backgroundColor: string;
}
export interface UpdateUserTagRequestType {
  id: string;
  name: string;
  textColor: string;
  backgroundColor: string;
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

export interface ToggleUserNoteTagRequestType {
  noteId: string;
  tagId: string;
}

export interface UserTagType {
  id: string;
  name: string;
  textColor: string;
  backgroundColor: string;
}
