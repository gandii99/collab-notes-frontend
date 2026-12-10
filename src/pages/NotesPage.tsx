import { useGetNotesQuery } from "../services/query/notes";
import NoteCard from "../components/NoteCard";
import { CreateNoteForm } from "../components/CreateNoteForm";
import { useState } from "react";
import MyButton from "../components/buttons/MyButton";
import SvgAdd from "../components/svg-icons/SvgAdd";

export default function NotesPage() {
  const [isCreatingNote, setIsCreatingNote] = useState(false);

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

  const myNotes = notes.filter((note) => note.owner);
  const sharedNotesList = notes.filter((note) => !note.owner);
  const sharedNotesReadOnly = sharedNotesList.filter(
    (note) => note.permission === "READ",
  );
  const sharedNotesEditable = sharedNotesList.filter(
    (note) => note.permission === "WRITE",
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col gap-y-6">
      <h1 className="text-3xl font-bold mb-8">Notatki</h1>

      {/* Twoje notatki */}
      <section>
        <div className="flex gap-x-2 items-center mb-4">
          <h2 className="text-2xl font-semibold">Twoje notatki</h2>

          <MyButton
            className="cursor-pointer"
            size="svg"
            onClick={() => {
              setIsCreatingNote((prev) => !prev);
            }}
          >
            <SvgAdd className="w-6 h-6" />
          </MyButton>
        </div>
        {isCreatingNote && (
          <div className="mb-8">
            <CreateNoteForm setIsCreatingNote={setIsCreatingNote} />
          </div>
        )}
        <div className="flex flex-wrap gap-4">
          {myNotes.length > 0 ? (
            myNotes.map((note) => <NoteCard key={note.id} note={note} />)
          ) : (
            <p className="text-gray-500">Brak twoich notatek</p>
          )}
        </div>
      </section>

      {/* Udostępnione notatki */}
      <section className="flex flex-col gap-y-4">
        <h2 className="text-2xl font-semibold ">Udostępnione notatki</h2>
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
