import { api } from "../../shared/api/api";
import type {
  CreateNoteRequestType,
  CreateShareNoteRequestType,
  CreateUserTagRequestType,
  NoteType,
  ToggleUserNoteTagRequestType,
  UpdateUserTagRequestType,
  UserTagType,
} from "../../types/note";
import type { EndpointReturnType } from "../../types/others";

const createNote = async (body: CreateNoteRequestType) => {
  const { data } = await api.post<EndpointReturnType<NoteType>>(`/notes`, body);
  return data.data;
};
const createUserTag = async (body: CreateUserTagRequestType) => {
  const { data } = await api.post<EndpointReturnType<UserTagType>>(
    `user-tags`,
    body,
  );
  return data.data;
};
const updateUserTag = async (body: UpdateUserTagRequestType) => {
  const { data } = await api.patch<EndpointReturnType<UserTagType>>(
    `user-tags/${body.id}`,
    body,
  );
  return data.data;
};

const createShareNote = async (body: CreateShareNoteRequestType) => {
  await api.patch<void>(`/notes/${body.noteId}/share`, {
    ...body,
    noteId: undefined,
  });
};

const getNotes = async () => {
  const { data } = await api.get<NoteType[]>(`/notes`);
  return data;
};

const getUserTags = async () => {
  const { data } = await api.get<UserTagType[]>(`/user-tags`);
  return data;
};

const getNoteById = async (noteId: string) => {
  const { data } = await api.get<NoteType>(`/notes/${noteId}`);
  return data;
};

const deleteNote = async (noteId: string) => {
  await api.delete(`/notes/${noteId}`);
};

const deleteShareNote = async ({
  noteId,
  userId,
}: {
  noteId: string;
  userId: number;
}) => {
  await api.delete(`/notes/${noteId}/delete-share/${userId}`);
};

//
const toggleUserNoteTag = async (body: ToggleUserNoteTagRequestType) => {
  const { data } = await api.post<EndpointReturnType<void>>(
    `/notes/${body.noteId}/tags/${body.tagId}`,
    {},
  );
  return data.data;
};

const toggleFavoriteNote = async (noteId: string) => {
  const { data } = await api.post<EndpointReturnType<void>>(
    `/notes/${noteId}/favorite`,
    {},
  );
  return data.data;
};
//

const noteAPI = {
  createNote,
  getNotes,
  getNoteById,
  deleteNote,
  createShareNote,
  deleteShareNote,
  toggleUserNoteTag,
  toggleFavoriteNote,
  createUserTag,
  updateUserTag,
  getUserTags,
};

export default noteAPI;
