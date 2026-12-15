import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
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
  // useDeleteNoteMutation,
  useDeleteShareNoteMutation,
  useToggleUserNoteTagMutation,
} from "../services/mutation/notes";
import { toastError, toastSuccess } from "../shared/toastHelpers";
import type { Client } from "@stomp/stompjs";
import clsx from "clsx";
import type { NoteType, UserTagType } from "../types/note";
import DeleteButton from "./buttons/DeleteButton";
import SvgTag from "./svg-icons/SvgTag";
import ReactSelectAsync from "./ReactSelectAsync";

export const NoteEdit: React.FC = () => {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  console.log("noteId", noteId);
  const [activeTagInput, setActiveTagInput] = useState(false);
  const [searchParams, setSearchParams] = useState("");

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

  const {
    data: userTagsData,
    isLoading: isUserTagsLoading,
    isSuccess: isUserTagsSuccess,
    error: userTagsError,
  } = useGetUserTagsQuery();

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
    mutate: toggleUserNoteTagMutation,
    isPending: isToggleUserNoteTagMutationPending,
  } = useToggleUserNoteTagMutation({
    onSuccess: () => {
      toastSuccess("Notatka została udostępniona.");
      // navigate("/notes");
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
  if (isNoteLoading || isUserTagsLoading) return <div>Ładowanie...</div>;
  if (userTagsError) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania notatki: {userTagsError?.message}
      </div>
    );
  }
  if (noteError) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania notatki: {noteError?.message}
      </div>
    );
  }

  return (
    <div className="note-edit flex justify-start gap-10 px-8 py-6">
      <div>
        {/* <div className="note-edit-header flex items-center justify-between mb-4">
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
        </div> */}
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
            className="note-content-textarea border bg-white rounded p-2 mt-4 w-[794.545px] h-[1023.64px] resize-none"
          />
        </div>
      </div>
      <div>
        {note?.owner && (
          <>
            <section>
              <div className="mt-4 flex items-center gap-4">
                <h2 className="flex items-center gap-x-2 text-xl font-semibold py-2">
                  <SvgTag />
                  Tags
                </h2>
              </div>

              <ReactSelectAsync<UserTagType>
                dataTest="filter-project"
                // key={changeDepartment}
                getOptionValueSelector={(value) => value.id}
                isMulti={true}
                label="Tags"
                loadOptions={(inputValue, options) => {
                  return options.filter(
                    (option) =>
                      (option.value.name &&
                        option.value.name
                          .toLowerCase()
                          .includes(inputValue.toLowerCase())) ||
                      false,
                  );
                }}
                options={userTagsData
                  ?.filter(
                    (tag) => !note.tags.map((e) => e.id).includes(tag.id),
                  )
                  .map((tag) => ({
                    value: tag,
                    label: (
                      <span
                        key={tag.id}
                        className="flex justify-center items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-lg h-6 cursor-pointer"
                        style={{
                          color: tag.textColor,
                          backgroundColor: tag.backgroundColor,
                          borderColor: tag.textColor,
                        }}
                        // onClick={async () => {
                        //   await toggleUserNoteTagMutation({
                        //     noteId: note.id,
                        //     tagId: tag.id,
                        //   });
                        //   //                             toggleUserNoteTagMutation
                        //   // isToggleUserNoteTagMutationPending
                        // }}
                      >
                        {tag.name}
                      </span>
                    ),
                  }))}
                placeholder={
                  <div className="flex justify-between">
                    <div className="flex items-center text-sm">Wybierz</div>
                  </div>
                }
                onChange={(selectedOption) => {
                  if (selectedOption.length > 0) {
                    searchParams.set(
                      "projectsId",
                      selectedOption.map((e) => e.value.id).join(","),
                    );
                  } else {
                    searchParams.delete("projectsId");
                  }
                  setSearchParams(searchParams);
                }}
                defaultValue={(() => {
                  if (note.tags.length > 0) {
                    return note.tags.map((tag) => ({
                      value: tag,
                      label: (
                        <span
                          key={tag.id}
                          className="flex justify-center items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-lg h-6 cursor-pointer"
                          style={{
                            color: tag.textColor,
                            backgroundColor: tag.backgroundColor,
                            borderColor: tag.textColor,
                          }}
                          // onClick={async () => {
                          //   await toggleUserNoteTagMutation({
                          //     noteId: note.id,
                          //     tagId: tag.id,
                          //   });
                          //   //                             toggleUserNoteTagMutation
                          //   // isToggleUserNoteTagMutationPending
                          // }}
                        >
                          {tag.name}
                        </span>
                      ),
                    }));
                  } else {
                    return undefined;
                  }
                })()}
              />
              <div className="mt-9"></div>
              <div className="w-full bg-white border rounded-xl">
                <div
                  className={clsx([""])}
                  onClick={() => setActiveTagInput((e) => !e)}
                >
                  <div className="flex items-start justify-start gap-x-2 gapy-2 py-2 px-2 border-b w-full h-10 text-gray-400">
                    {note.tags.length
                      ? note.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className="flex justify-center items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-lg h-6 cursor-pointer"
                            style={{
                              color: tag.textColor,
                              backgroundColor: tag.backgroundColor,
                              borderColor: tag.textColor,
                            }}
                            onClick={async () => {
                              await toggleUserNoteTagMutation({
                                noteId: note.id,
                                tagId: tag.id,
                              });
                              //                             toggleUserNoteTagMutation
                              // isToggleUserNoteTagMutationPending
                            }}
                          >
                            {tag.name}
                          </span>
                        ))
                      : "Click add tags"}
                  </div>

                  <div className="flex items-start justify-start gap-x-2 gapy-2 pt-2 px-2 w-full h-10">
                    {userTagsData
                      ?.filter(
                        (tag) => !note.tags.map((e) => e.id).includes(tag.id),
                      )
                      ?.map((tag) => (
                        <span
                          key={tag.id}
                          className="flex justify-center items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-lg h-6 cursor-pointer"
                          style={{
                            color: tag.textColor,
                            backgroundColor: tag.backgroundColor,
                            borderColor: tag.textColor,
                          }}
                          onClick={async () => {
                            await toggleUserNoteTagMutation({
                              noteId: note.id,
                              tagId: tag.id,
                            });
                            //                             toggleUserNoteTagMutation
                            // isToggleUserNoteTagMutationPending
                          }}
                        >
                          {tag.name}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </section>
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
                  note?.sharedToUsers.filter(
                    (user) => user.permission === "READ",
                  ).length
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
          </>
        )}
      </div>
    </div>
  );
};
