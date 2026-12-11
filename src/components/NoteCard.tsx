import { Link } from "react-router-dom";
import type { NoteType } from "../types/note";

export const NoteCard = ({ note }: { note: NoteType }) => {
  return (
    <Link key={note.id} to={`/notes/${note.id}`}>
      <div className="flex flex-col justify-between gap-y-4 bg-white h-[320px] w-[300px] rounded-xl shadow hover:shadow-lg transition overflow-hidden py-4 px-6">
        <h3 className="font-semibold text-lg">{note.title}</h3>
        <p className="flex-grow text-gray-600 text-md py-2">
          {note.content.substring(0, 300).trim()}...
        </p>
        <p className="text-gray-400 text-xs mt-2">
          {new Date(note.createdAt).toLocaleDateString()},{" "}
          {new Date(note.createdAt)
            .toLocaleTimeString()
            .split(":")
            .slice(0, 2)
            .join(":")}
        </p>
      </div>
    </Link>
  );
};

export default NoteCard;
