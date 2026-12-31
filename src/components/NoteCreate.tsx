import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateNoteMutation } from "../services/mutation/notes";
import MyButton from "./buttons/MyButton";
import { NoteEditor } from "./NoteEditor";

export const NoteCreate = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [contentText, setContentText] = useState("");

  const { mutate, isPending } = useCreateNoteMutation({
    onSuccess: async () => {
      setTitle("");
      setContent("");
      setContentText("");
      await navigate("/notes");
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !contentText.trim()) return;
    mutate({ title: title.trim(), content });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-8">
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[1200px]">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <NoteEditor
            content={content}
            placeholder="What's on your mind?"
            onChange={(html, text) => {
              setContent(html);
              setContentText(text);
            }}
          >
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Title"
              aria-label="Note title"
              className="mb-8 w-full border-none bg-transparent text-3xl font-semibold tracking-tight text-gray-900 outline-none placeholder:text-gray-400 focus:ring-0 sm:text-4xl"
            />
          </NoteEditor>
        </div>

        <div className="mt-4 flex justify-end">
          <MyButton
            type="submit"
            kind="primary"
            className="cursor-pointer"
            disabled={isPending || !title.trim() || !contentText.trim()}
          >
            {isPending ? "Creating…" : "Create note"}
          </MyButton>
          <MyButton
            type="button"
            className="ml-2 cursor-pointer"
            kind="dangerOutline"
            onClick={() => navigate(-1)}
          >
            Cancel
          </MyButton>
        </div>
      </form>
    </div>
  );
};
