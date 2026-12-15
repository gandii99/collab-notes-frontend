import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateNoteMutation } from "../services/mutation/notes";
import MyButton from "./buttons/MyButton";

export const NoteCreate: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const { mutate, isPending } = useCreateNoteMutation({
    onSuccess: async () => {
      setTitle("");
      setContent("");
      await navigate("/notes");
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
    <div className="note-create flex justify-start gap-10 px-8 py-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label>
          <p className="text-gray-600">Tytuł</p>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              const newTitle = e.target.value;
              setTitle(newTitle);
            }}
            placeholder="Tytuł notatki"
            className="note-title-input border bg-white rounded p-2 w-[794.545px]"
          />
        </label>

        <label className="flex flex-col gap-0">
          <p className="text-gray-600">Treść</p>
          <textarea
            value={content}
            onChange={(e) => {
              const newContent = e.target.value;
              setContent(newContent);
            }}
            placeholder="Treść notatki..."
            className="note-content-textarea border bg-white rounded p-2 w-[794.545px] h-[1023.64px] resize-none"
          />
        </label>
        <div className="flex justify-end">
          <MyButton
            type="submit"
            kind="primary"
            className="cursor-pointer"
            disabled={isPending || !title.trim() || !content.trim()}
          >
            {isPending ? "Tworzenie..." : "Utwórz notatkę"}
          </MyButton>
          <MyButton
            className="ml-2 cursor-pointer"
            kind="dangerOutline"
            onClick={async () => {
              setTitle("");
              setContent("");
              await navigate(-1);
            }}
          >
            Anuluj
          </MyButton>
        </div>
      </form>
    </div>
  );
};
