import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  createNotesWebSocket,
  sendNoteUpdate,
} from "../shared/api/webSocketApi";
import { useGetNoteByIdQuery } from "../services/query/notes";
import {
  useCreateShareNoteMutation,
  // useDeleteNoteMutation,
  useDeleteShareNoteMutation,
} from "../services/mutation/notes";
import { toastError, toastSuccess } from "../shared/toastHelpers";
import type { Client } from "@stomp/stompjs";
import clsx from "clsx";
import type { NoteType } from "../types/note";
import DeleteButton from "./buttons/DeleteButton";

export const NoteEdit: React.FC = () => {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  console.log("noteId", noteId);

  // const { mutate: deleteNote, isPending: isDeleting } = useDeleteNoteMutation({
  //   onSuccess: () => {
  //     toastSuccess("Notatka została usunięta.");
  //     navigate("/notes");
  //   },
  //   onError: (error) => {
  //     toastError(error, "Nie udało się usunąć notatki.");
  //   },
  // });

  //, isPending: isDeletingShareNote
  const { mutate: deleteShareNote } = useDeleteShareNoteMutation({
    onSuccess: () => {
      toastSuccess("Udostępnienie notatki zostało usunięte.");
      navigate("/notes");
    },
    onError: (error) => {
      toastError(error, "Nie udało się usunąć udostępnienia notatki.");
    },
  });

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

  const {
    data: note,
    isLoading: isNoteLoading,
    error: noteError,
  } = useGetNoteByIdQuery({ noteId });

  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [emailToShare, setEmailToShare] = useState("");
  const [permissionToShare, setPermissionToShare] = useState<"READ" | "WRITE">(
    "READ",
  );
  const [isConnected, setIsConnected] = useState(false);

  const clientRef = useRef<Client | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    initializedRef.current = false;
  }, [noteId]);

  useEffect(() => {
    if (note && !initializedRef.current) {
      setContent(note.content ?? "");
      setTitle(note.title ?? "");
      initializedRef.current = true;
    }
  }, [note]);

  useEffect(() => {
    if (!noteId) return;

    const client = createNotesWebSocket(
      noteId,
      (update) => {
        console.log("Received update", update);

        if (update.title !== undefined) {
          setTitle(update.title);
        }

        const nextContent = update.patch ?? update.content;

        if (nextContent !== undefined) {
          setContent(nextContent);
        }

        queryClient.setQueryData<NoteType | undefined>(
          ["notes", noteId],
          (prev) => {
            if (!prev) {
              return prev;
            }

            return {
              ...prev,
              ...(update.title !== undefined ? { title: update.title } : {}),
              ...(nextContent !== undefined ? { content: nextContent } : {}),
            };
          },
        );

        queryClient.setQueryData<NoteType[] | undefined>(["notes"], (prev) => {
          if (!prev) {
            return prev;
          }

          return prev.map((item) =>
            item.id === noteId
              ? {
                  ...item,
                  ...(update.title !== undefined
                    ? { title: update.title }
                    : {}),
                  ...(nextContent !== undefined
                    ? { content: nextContent }
                    : {}),
                }
              : item,
          );
        });

        queryClient.invalidateQueries({
          queryKey: ["notes", noteId],
        });
      },
      (connected) => {
        setIsConnected(connected);
      },
    );

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [noteId]);

  // const handleSave = () => {
  //   if (!clientRef.current || !noteId) {
  //     return;
  //   }
  //   sendNoteUpdate(clientRef.current, noteId, title, content);
  // };

  // const handleDelete = () => {
  //   if (!noteId) {
  //     return;
  //   }

  //   const confirmed = window.confirm(
  //     `Czy na pewno chcesz usunąć notatkę "${title || "bez tytułu"}"?`,
  //   );

  //   if (!confirmed) {
  //     return;
  //   }

  //   if (clientRef.current) {
  //     clientRef.current.deactivate();
  //     clientRef.current = null;
  //   }

  //   deleteNote(noteId);
  // };

  if (!noteId) return <div>Brak ID notatki...</div>;
  if (isNoteLoading) return <div>Ładowanie...</div>;
  if (noteError) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania notatki: {noteError?.message}
      </div>
    );
  }

  return (
    <div className="note-edit flex justify-start gap-10">
      <div>
        <div className="note-edit-header flex items-center justify-between mb-4">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="back-btn border bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition cursor-pointer"
            >
              ← Powrót
            </button>
          </div>

          <div
            className={clsx([
              isConnected ? "bg-green-400" : "bg-red-200",
              "p-1 rounded text-white font-semibold",
            ])}
          >
            <span
              className={`status ${isConnected ? "connected" : "disconnected"}`}
            >
              {isConnected ? "Połączono" : "Rozłączono"}
            </span>
          </div>
        </div>
        <div>
          <p className="text-gray-600">Tytuł</p>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              const newTitle = e.target.value;
              setTitle(newTitle);

              if (debounceRef.current) {
                clearTimeout(debounceRef.current);
              }

              debounceRef.current = setTimeout(() => {
                if (clientRef.current && noteId) {
                  sendNoteUpdate(clientRef.current, noteId, newTitle, content);
                }
              }, 400);
            }}
            placeholder="Tytuł notatki"
            className="note-title-input border bg-white rounded p-2 w-[794.545px]"
          />
        </div>
        <div className="note-content">
          <textarea
            value={content}
            disabled={note?.permission !== "WRITE"}
            // onChange={(e) => setContent(e.target.value)}
            onChange={(e) => {
              if (note?.permission !== "WRITE") {
                return;
              }
              const newContent = e.target.value;
              setContent(newContent);

              if (debounceRef.current) {
                clearTimeout(debounceRef.current);
              }

              debounceRef.current = setTimeout(() => {
                if (clientRef.current && noteId) {
                  sendNoteUpdate(clientRef.current, noteId, title, newContent);
                }
              }, 400); // debounce delay
            }}
            placeholder="Treść notatki..."
            className="note-content-textarea border bg-white rounded p-2 mt-4 w-[794.545px] h-[1123.64px] resize-none"
          />
        </div>
      </div>
      <div>
        {/* <div className="flex gap-3 mt-4">
          <button
            onClick={handleSave}
            disabled={!isConnected}
            className="cursor-pointer save-btn bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            Zapisz
          </button>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="cursor-pointer bg-red-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {isDeleting ? "Usuwanie..." : "Usuń"}
          </button>
        </div> */}

        {note?.owner && (
          <section>
            <div className="mt-4 flex items-center gap-4">
              <h2 className="text-xl font-semibold py-2">Udostępnienia</h2>
            </div>
            <div>
              <input
                placeholder="Wpisz adres e-mail, aby udostępnić notatkę"
                className="share-input border rounded p-2 mr-2"
                type="text"
                value={emailToShare}
                onChange={(e) => setEmailToShare(e.target.value)}
              />
              <select
                className="share-select border rounded p-2 mr-2"
                value={permissionToShare}
                onChange={(e) =>
                  setPermissionToShare(e.target.value as "READ" | "WRITE")
                }
              >
                <option value="READ">Czytanie</option>
                <option value="WRITE">Zapis</option>
              </select>

              <button
                onClick={() => {
                  createShareNote({
                    email: emailToShare,
                    noteId: noteId,
                    permission: permissionToShare,
                  });
                }}
                disabled={isSharingNote}
                className="share-btn bg-green-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
              >
                Dodaj
              </button>
            </div>
            <div className="mt-4 ">
              Możliwość edycji:{" "}
              {
                note?.sharedToUsers.filter(
                  (user) => user.permission === "WRITE",
                ).length
              }
              <div className="flex">
                {note?.sharedToUsers
                  .filter((user) => user.permission === "WRITE")
                  .map((user) => (
                    <div
                      key={user.userId}
                      className="border p-2 rounded mb-2 flex items-center gap-2"
                    >
                      <DeleteButton
                        onClick={() =>
                          deleteShareNote({ noteId, userId: user.userId })
                        }
                      />

                      <p>{user.email}</p>
                    </div>
                  ))}
              </div>
            </div>
            <div className="mt-4 ">
              Tylko odczyt:{" "}
              {
                note?.sharedToUsers.filter((user) => user.permission === "READ")
                  .length
              }
              <div className="flex">
                {note?.sharedToUsers
                  .filter((user) => user.permission === "READ")
                  .map((user) => (
                    <div
                      key={user.userId}
                      className="border p-2 rounded mb-2 flex items-center gap-2"
                    >
                      <DeleteButton
                        onClick={() =>
                          deleteShareNote({ noteId, userId: user.userId })
                        }
                      />

                      <p>{user.email}</p>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
