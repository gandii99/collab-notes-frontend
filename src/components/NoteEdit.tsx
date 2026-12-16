import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import type { Client } from "@stomp/stompjs";

import {
  createNotesWebSocket,
  sendNoteUpdate,
} from "../shared/api/webSocketApi";

import {
  useGetNoteByIdQuery,
  useGetUserTagsQuery,
} from "../services/query/notes";

import {
  useCreateShareNoteMutation,
  useDeleteShareNoteMutation,
  useToggleUserNoteTagMutation,
} from "../services/mutation/notes";

import { toastError, toastSuccess } from "../shared/toastHelpers";
import type { NoteType } from "../types/note";

import DeleteButton from "./buttons/DeleteButton";
import SvgTag from "./svg-icons/SvgTag";

export const NoteEdit: React.FC = () => {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [searchPhraseTags, setSearchPhraseTags] = useState("");
  const [emailToShare, setEmailToShare] = useState("");
  const [permissionToShare, setPermissionToShare] = useState<"READ" | "WRITE">(
    "READ",
  );
  const [isConnected, setIsConnected] = useState(false);
  console.log("isConnected", isConnected);

  const clientRef = useRef<Client | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  const {
    data: note,
    isLoading: isNoteLoading,
    error: noteError,
  } = useGetNoteByIdQuery({ noteId });

  const {
    data: userTagsData,
    isLoading: isUserTagsLoading,
    error: userTagsError,
  } = useGetUserTagsQuery();

  // Initialize form when the note is loaded.
  useEffect(() => {
    initializedRef.current = false;
  }, [noteId]);

  useEffect(() => {
    if (!note || initializedRef.current) return;

    setTitle(note.title ?? "");
    setContent(note.content ?? "");
    initializedRef.current = true;
  }, [note]);

  // Send note updates with debounce.
  const scheduleNoteUpdate = (nextTitle: string, nextContent: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (!clientRef.current || !noteId) return;

      sendNoteUpdate(clientRef.current, noteId, nextTitle, nextContent);
    }, 400);
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // WebSocket connection.
  useEffect(() => {
    if (!noteId) return;

    const client = createNotesWebSocket(
      noteId,
      (update) => {
        const nextContent = update.patch ?? update.content;

        if (update.title !== undefined) {
          setTitle(update.title);
        }

        if (nextContent !== undefined) {
          setContent(nextContent);
        }

        queryClient.setQueryData<NoteType | undefined>(
          ["notes", noteId],
          (previousNote) => {
            if (!previousNote) return previousNote;

            return {
              ...previousNote,
              ...(update.title !== undefined && { title: update.title }),
              ...(nextContent !== undefined && { content: nextContent }),
            };
          },
        );

        queryClient.setQueryData<NoteType[] | undefined>(
          ["notes"],
          (previousNotes) => {
            if (!previousNotes) return previousNotes;

            return previousNotes.map((item) =>
              item.id === noteId
                ? {
                    ...item,
                    ...(update.title !== undefined && {
                      title: update.title,
                    }),
                    ...(nextContent !== undefined && {
                      content: nextContent,
                    }),
                  }
                : item,
            );
          },
        );

        queryClient.invalidateQueries({
          queryKey: ["notes", noteId],
        });
      },
      setIsConnected,
    );

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [noteId, queryClient]);

  // Mutations.
  const { mutate: createShareNote, isPending: isSharingNote } =
    useCreateShareNoteMutation({
      onSuccess: () => {
        toastSuccess("Notatka została udostępniona.");
        navigate("/notes");
      },
      onError: (error) => {
        toastError(error, "Nie udało się udostępnić notatki.");
      },
    });

  const { mutate: deleteShareNote } = useDeleteShareNoteMutation({
    onSuccess: () => {
      toastSuccess("Udostępnienie notatki zostało usunięte.");
      navigate("/notes");
    },
    onError: (error) => {
      toastError(error, "Nie udało się usunąć udostępnienia notatki.");
    },
  });

  const { mutate: toggleUserNoteTag } = useToggleUserNoteTagMutation({
    onError: (error) => {
      toastError(error, "Nie udało się zmienić tagów notatki.");
    },
  });

  if (!noteId) {
    return <div>Brak ID notatki...</div>;
  }

  if (isNoteLoading || isUserTagsLoading) {
    return <div>Ładowanie...</div>;
  }

  if (noteError || userTagsError) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania notatki:{" "}
        {noteError?.message ?? userTagsError?.message}
      </div>
    );
  }

  if (!note) {
    return <div className="p-4">Nie znaleziono notatki.</div>;
  }

  const tags = userTagsData ?? [];
  const assignedTagIds = new Set(note.tags.map((tag) => tag.id));

  const availableTags = tags.filter(
    (tag) =>
      !assignedTagIds.has(tag.id) &&
      tag.name
        .toLocaleLowerCase()
        .includes(searchPhraseTags.toLocaleLowerCase()),
  );

  const editableUsers = note.sharedToUsers.filter(
    (user) => user.permission === "WRITE",
  );

  const readOnlyUsers = note.sharedToUsers.filter(
    (user) => user.permission === "READ",
  );

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    scheduleNoteUpdate(newTitle, content);
  };

  const handleContentChange = (newContent: string) => {
    if (note.permission !== "WRITE") return;

    setContent(newContent);
    scheduleNoteUpdate(title, newContent);
  };

  const handleToggleTag = (tagId: string) => {
    toggleUserNoteTag({
      noteId: note.id,
      tagId,
    });
  };

  const handleShareNote = () => {
    if (!emailToShare.trim()) return;

    createShareNote({
      email: emailToShare,
      noteId,
      permission: permissionToShare,
    });
  };

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        {/* Note editor */}
        <section className="order-1 min-w-0">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-4 py-3 sm:px-6">
              <h1 className="text-lg font-semibold text-gray-800">Note edit</h1>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <div className="space-y-2">
                <label
                  htmlFor="note-title"
                  className="text-sm font-medium text-gray-600"
                >
                  Tytuł
                </label>

                <input
                  id="note-title"
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Tytuł notatki"
                  disabled={note.permission !== "WRITE"}
                  className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="note-content"
                  className="text-sm font-medium text-gray-600"
                >
                  Treść
                </label>

                <textarea
                  id="note-content"
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Treść notatki..."
                  disabled={note.permission !== "WRITE"}
                  className="min-h-[60vh] w-full min-w-0 resize-y rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100 sm:min-h-[75vh]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Management sidebar */}
        {note.owner && (
          <aside className="order-2 min-w-0 space-y-6 xl:sticky xl:top-6">
            {/* Tags */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
                <SvgTag />
                <h2 className="font-semibold text-gray-800">Tags</h2>
              </div>

              <div className="space-y-4 p-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Przypisane tagi
                  </p>

                  <div className="flex min-h-10 flex-wrap items-center gap-2">
                    {note.tags.length > 0 ? (
                      note.tags.map((tag) => (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleTag(tag.id)}
                          className="max-w-full truncate rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-75"
                          style={{
                            color: tag.textColor,
                            backgroundColor: tag.backgroundColor,
                            borderColor: tag.textColor,
                          }}
                        >
                          {tag.name}
                        </button>
                      ))
                    ) : (
                      <span className="text-sm text-gray-400">
                        Brak przypisanych tagów
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="tag-search"
                    className="text-xs font-medium uppercase tracking-wide text-gray-500"
                  >
                    Dodaj tag
                  </label>

                  <input
                    id="tag-search"
                    type="text"
                    value={searchPhraseTags}
                    onChange={(e) => setSearchPhraseTags(e.target.value)}
                    placeholder="Szukaj tagów..."
                    className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto">
                  {availableTags.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => handleToggleTag(tag.id)}
                      className="max-w-full truncate rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-75"
                      style={{
                        color: tag.textColor,
                        backgroundColor: tag.backgroundColor,
                        borderColor: tag.textColor,
                      }}
                    >
                      {tag.name}
                    </button>
                  ))}

                  {availableTags.length === 0 && (
                    <p className="text-sm text-gray-400">
                      Nie znaleziono tagów.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Sharing */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-200 px-4 py-3">
                <h2 className="font-semibold text-gray-800">Shares</h2>
              </div>

              <div className="space-y-4 p-4">
                <div className="space-y-2">
                  <label
                    htmlFor="share-email"
                    className="text-xs font-medium uppercase tracking-wide text-gray-500"
                  >
                    E-mail
                  </label>

                  <input
                    id="share-email"
                    type="email"
                    value={emailToShare}
                    onChange={(e) => setEmailToShare(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row xl:flex-col 2xl:flex-row">
                  <select
                    value={permissionToShare}
                    onChange={(e) =>
                      setPermissionToShare(e.target.value as "READ" | "WRITE")
                    }
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="READ">Read</option>
                    <option value="WRITE">Edit</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleShareNote}
                    disabled={isSharingNote || !emailToShare.trim()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSharingNote ? "Dodawanie..." : "Dodaj"}
                  </button>
                </div>

                {/* Write permission */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">
                      Can edit
                    </h3>
                    <span className="text-xs text-gray-400">
                      {editableUsers.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {editableUsers.map((user) => (
                      <div
                        key={user.userId}
                        className="flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 p-2"
                      >
                        <DeleteButton
                          onClick={() =>
                            deleteShareNote({ noteId, userId: user.userId })
                          }
                        />
                        <p className="min-w-0 flex-1 truncate text-sm text-gray-700">
                          {user.email}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Read permission */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">
                      Only read
                    </h3>
                    <span className="text-xs text-gray-400">
                      {readOnlyUsers.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {readOnlyUsers.map((user) => (
                      <div
                        key={user.userId}
                        className="flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 p-2"
                      >
                        <DeleteButton
                          onClick={() =>
                            deleteShareNote({ noteId, userId: user.userId })
                          }
                        />
                        <p className="min-w-0 flex-1 truncate text-sm text-gray-700">
                          {user.email}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </aside>
        )}
      </div>
    </main>
  );
};
