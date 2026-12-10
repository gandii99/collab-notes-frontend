import { api } from "../../shared/api/api";
import type {
  CreateNoteRequestType,
  CreateShareNoteRequestType,
  NoteType,
} from "../../types/note";
import type { EndpointReturnType } from "../../types/others";

const createNote = async (body: CreateNoteRequestType) => {
  const { data } = await api.post<EndpointReturnType<NoteType>>(`/notes`, body);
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

const noteAPI = {
  createNote,
  getNotes,
  getNoteById,
  deleteNote,
  createShareNote,
  deleteShareNote,
};

export default noteAPI;
