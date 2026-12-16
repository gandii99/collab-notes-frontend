import { Link } from "react-router-dom";
import type { NoteType } from "../types/note";
import SvgFavourite from "./svg-icons/SvgFavourite";
import { useToggleFavoriteNoteMutation } from "../services/mutation/notes";
import clsx from "clsx";

// useToggleUserNoteTagMutation
// useToggleFavoriteNoteMutation

export const NoteCard = ({ note }: { note: NoteType }) => {
  const {
    mutate: toggleFavoriteNoteMutation,
    isPending: isToggleFavoriteNoteMutationPending,
  } = useToggleFavoriteNoteMutation({
    onSuccess: async () => {},
  });

  return (
    <Link key={note.id} to={`/notes/${note.id}`}>
      <div className="flex flex-col justify-between gap-y-2 bg-white min-h-80 w-75 rounded-2xl shadow hover:shadow-lg transition overflow-hidden pt-2 pb-1 px-3 md:pt-4 md:px-6">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-lg">{note.title}</h3>
          <button
            className="flex gap-x-1 cursor-pointer"
            disabled={isToggleFavoriteNoteMutationPending}
            onClick={(e) => {
              e.preventDefault();
              toggleFavoriteNoteMutation(note.id);
            }}
          >
            <SvgFavourite
              className={clsx([
                "text-yellow-400 w-5 h-5",
                note.favorite
                  ? "fill-current hover:fill-none"
                  : "fill-none hover:fill-current",
              ])}
            />
          </button>
        </div>
        <p className="grow text-gray-600 text-base py-2 overflow-hidden">
          {note.content.substring(0, 200).trim()}...
        </p>
        <div className="flex flex-wrap gap-2">
          {note.tags?.map((tag) => (
            <span
              key={tag.id}
              className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded"
              style={{
                color: tag.textColor,
                backgroundColor: tag.backgroundColor,
                borderColor: tag.textColor,
              }}
            >
              {tag.name}
            </span>
          ))}
        </div>
        <p className="flex justify-end text-gray-400 text-xs mt-2">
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
