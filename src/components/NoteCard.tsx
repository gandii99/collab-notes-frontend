import { Link } from "react-router-dom";
import type { NoteType } from "../types/note";

export const NoteCard = ({ note }: { note: NoteType }) => {
  return (
    <div className="bg-white w-[220px] rounded-lg shadow hover:shadow-lg transition overflow-hidden">
      <Link key={note.id} className="block p-4" to={`/notes/${note.id}`}>
        <h3 className="font-semibold text-lg">{note.title}</h3>
        <p className="text-gray-600 text-sm mt-1">
          {note.content.substring(0, 100)}...
        </p>
        <p className="text-gray-400 text-xs mt-2">
          {new Date(note.createdAt).toLocaleDateString()},{" "}
          {new Date(note.createdAt)
            .toLocaleTimeString()
            .split(":")
            .slice(0, 2)
            .join(":")}
        </p>
      </Link>
    </div>
  );
};

export default NoteCard;
