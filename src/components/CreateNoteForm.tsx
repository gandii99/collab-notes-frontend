import { useState } from "react";
import { useCreateNoteMutation } from "../services/mutation/notes";
import MyButton from "./buttons/MyButton";

export const CreateNoteForm = ({
  setIsCreatingNote,
}: {
  setIsCreatingNote: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const { mutate, isPending } = useCreateNoteMutation({
    onSuccess: () => {
      setTitle("");
      setContent("");
      setIsCreatingNote(false);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    mutate({ title: title.trim(), content: content.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-lg shadow-md w-full max-w-xl"
    >
      <h2 className="text-xl font-semibold mb-4">Nowa notatka</h2>

      <div className="mb-4">
        <label
          htmlFor="new-note-title"
          className="block text-sm font-medium mb-2"
        >
          Tytuł
        </label>
        <input
          id="new-note-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Wpisz tytuł notatki"
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="new-note-content"
          className="block text-sm font-medium mb-2"
        >
          Treść
        </label>
        <textarea
          id="new-note-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Wpisz treść notatki"
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[140px]"
        />
      </div>

      <MyButton
        type="submit"
        kind="primary"
        className="cursor-pointer"
        disabled={isPending || !title.trim() || !content.trim()}
      >
        {isPending ? "Tworzenie..." : "Utwórz notatkę"}
      </MyButton>
      <MyButton
        onClick={() => setIsCreatingNote(false)}
        className="ml-2 cursor-pointer"
        kind="dangerOutline"
      >
        Anuluj
      </MyButton>
    </form>
  );
};
