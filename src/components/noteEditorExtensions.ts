import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";

export const createNoteExtensions = (placeholder: string) => [
  StarterKit.configure({
    link: { openOnClick: false, autolink: true, linkOnPaste: true },
  }),
  Placeholder.configure({ placeholder }),
  Highlight,
  Image,
  Subscript,
  Superscript,
  TaskList,
  TaskItem.configure({ nested: true }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
    alignments: ["left", "center", "right", "justify"],
  }),
];
