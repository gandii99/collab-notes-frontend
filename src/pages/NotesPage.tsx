import { useGetNotesQuery } from "../services/query/notes";
import NoteCard from "../components/NoteCard";
import { CreateNoteForm } from "../components/CreateNoteForm";
import { useState } from "react";
import SvgFavourite from "../components/svg-icons/SvgFavourite";
import { useSearchParams } from "react-router-dom";
import useMediaQuery from "../hooks/useMediaQuery";
import clsx from "clsx";

export default function NotesPage() {
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("query")?.toLocaleLowerCase() || "";
  const isMd = useMediaQuery("(min-width: 768px)");

  const {
    data: notesData,
    isLoading: isNotesLoading,
    isSuccess: isNotesSuccess,
    error: notesError,
  } = useGetNotesQuery();

  if (isNotesLoading) return <div className="p-4">Ładowanie...</div>;
  if (!isNotesSuccess) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania notatek: {notesError?.message}
      </div>
    );
  }

  const notes = notesData || [];

  const myNotes = notes
    .filter((note) => note.owner)
    .filter(
      (note) =>
        note.content.toLocaleLowerCase().includes(searchQuery) ||
        note.title.toLocaleLowerCase().includes(searchQuery),
    );

  const pinnedNotes = notes
    .filter((note) => note.favorite)
    .filter(
      (note) =>
        note.content.toLocaleLowerCase().includes(searchQuery) ||
        note.title.toLocaleLowerCase().includes(searchQuery),
    );

  const sharedNotesList = notes
    .filter((note) => !note.owner)
    .filter(
      (note) =>
        note.content.toLocaleLowerCase().includes(searchQuery) ||
        note.title.toLocaleLowerCase().includes(searchQuery),
    );
  const sharedNotesReadOnly = sharedNotesList
    .filter((note) => note.permission === "READ")
    .filter(
      (note) =>
        note.content.toLocaleLowerCase().includes(searchQuery) ||
        note.title.toLocaleLowerCase().includes(searchQuery),
    );
  const sharedNotesEditable = sharedNotesList
    .filter((note) => note.permission === "WRITE")
    .filter(
      (note) =>
        note.content.toLocaleLowerCase().includes(searchQuery) ||
        note.title.toLocaleLowerCase().includes(searchQuery),
    );

  return (
    <div className=" bg-gray-50 px-2 md:px-8 lg:px-12 py-2 md:py-6 flex flex-col gap-y-6 ">
      <div className="flex justify-center">
        <input
          type="text"
          placeholder="Search notes..."
          className="px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-1/2"
          value={searchParams.get("query") || ""}
          onChange={(e) => {
            const query = e.target.value;
            setSearchParams((prev) => {
              prev.set("query", query);
              return prev;
            });
          }}
        />
      </div>
      <section>
        <div className="flex gap-x-2 items-center mb-4">
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 grow"></div>
          <div className="flex items-center gap-x-2 border border-gray-200 rounded-2xl py-1 px-3 text-base text-gray-600 font-semibold bg-gray-100">
            <SvgFavourite /> PINNED{" "}
            <p className="text-gray-400 text-sm font-normal">
              ({pinnedNotes.length})
            </p>
          </div>
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 grow"></div>
        </div>
        {isCreatingNote && (
          <div className="mb-8">
            <CreateNoteForm setIsCreatingNote={setIsCreatingNote} />
          </div>
        )}
        <div
          className={clsx([
            "flex flex-wrap gap-4",
            isMd ? "" : "justify-center",
          ])}
        >
          {pinnedNotes.length > 0 ? (
            pinnedNotes.map((note) => <NoteCard key={note.id} note={note} />)
          ) : (
            <p className="text-gray-500">Brak twoich notatek</p>
          )}
        </div>
      </section>
      {/* Twoje notatki */}
      <section>
        <div className="flex gap-x-2 items-center mb-4">
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 grow"></div>
          <div className="flex items-center gap-x-2 border border-gray-200 rounded-2xl py-1 px-3 text-base text-gray-600 font-semibold bg-gray-100">
            ALL NOTES
            <p className="text-gray-400 text-sm font-normal">
              ({myNotes.length})
            </p>
          </div>
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 grow"></div>
        </div>
        {isCreatingNote && (
          <div className="mb-8">
            <CreateNoteForm setIsCreatingNote={setIsCreatingNote} />
          </div>
        )}
        <div
          className={clsx([
            "flex flex-wrap gap-4",
            isMd ? "" : "justify-center",
          ])}
        >
          {myNotes.length > 0 ? (
            myNotes.map((note) => <NoteCard key={note.id} note={note} />)
          ) : (
            <p className="text-gray-500">Brak twoich notatek</p>
          )}
        </div>
      </section>
      {/* Udostępnione notatki */}
      <section className="flex flex-col gap-y-4">
        <div className="flex gap-x-2 items-center mb-4">
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 flex-grow"></div>
          <div className="flex items-center gap-x-2 border border-gray-200 rounded-2xl py-1 px-3 text-base text-gray-600 font-semibold bg-gray-100">
            SHARED NOTES
            <p className="text-gray-400 text-sm font-normal">
              ({sharedNotesList.length})
            </p>
          </div>
          <div className="h-[2px] bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 flex-grow"></div>
        </div>
        <section>
          <h3 className="text-lg font-medium text-gray-500">
            Tylko do odczytu
          </h3>
          <div className="space-y-3">
            {sharedNotesReadOnly.length > 0 ? (
              sharedNotesReadOnly.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))
            ) : (
              <p className="text-gray-500">Brak udostępnionych notatek</p>
            )}
          </div>
        </section>
        <section>
          <h3 className="text-lg font-medium text-gray-500">Do edycji</h3>
          <div className="space-y-3">
            {sharedNotesEditable.length > 0 ? (
              sharedNotesEditable.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))
            ) : (
              <p className="text-gray-500">Brak udostępnionych notatek</p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}
