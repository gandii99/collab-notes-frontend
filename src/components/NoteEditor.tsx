import { useEffect, useMemo, useRef, type ReactNode } from "react";
import type { Content, JSONContent } from "@tiptap/core";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import {
  TextAlignCenter,
  TextAlignJustify,
  TextAlignStart,
  TextAlignEnd,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  ListTodo,
  Redo2,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Underline as UnderlineIcon,
  Undo2,
  LinkOff,
} from "lucide-react";
import { createNoteExtensions } from "./noteEditorExtensions";

type ToolbarButtonProps = {
  onClick: () => void;
  title: string;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
};

const ToolbarButton = ({
  onClick,
  title,
  children,
  active = false,
  disabled = false,
}: ToolbarButtonProps) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    disabled={disabled}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors ${
      active
        ? "bg-blue-100 text-blue-700 ring-1 ring-blue-300"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    } disabled:cursor-not-allowed disabled:opacity-35`}
  >
    {children}
  </button>
);

const ToolbarGroup = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-1">{children}</div>
);

const ToolbarSeparator = () => (
  <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-gray-200" />
);

const parseEditorContent = (content: string): Content => {
  try {
    const parsed: unknown = JSON.parse(content);
    if (isTiptapDocument(parsed)) return parsed;
  } catch {
    // Existing notes are stored as HTML strings; use that format when this isn't Tiptap JSON.
  }

  return content;
};

const isTiptapDocument = (value: unknown): value is JSONContent =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  "type" in value &&
  value.type === "doc" &&
  (!("content" in value) ||
    (Array.isArray(value.content) && value.content.every(isTiptapNode)));

const isTiptapNode = (value: unknown): value is JSONContent =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  "type" in value &&
  typeof value.type === "string" &&
  (!("content" in value) ||
    (Array.isArray(value.content) && value.content.every(isTiptapNode)));

type NoteEditorProps = {
  content: string;
  placeholder: string;
  children?: ReactNode;
  editable?: boolean;
  onChange?: (html: string, text: string) => void;
};

export const NoteEditor = ({
  content,
  placeholder,
  children,
  editable = true,
  onChange,
}: NoteEditorProps) => {
  const extensions = useMemo(() => createNoteExtensions(placeholder), [placeholder]);
  const lastExternalContent = useRef(content);
  const editor = useEditor({
    extensions,
    content: parseEditorContent(content),
    editable,
    onUpdate: ({ editor: currentEditor }) => {
      onChange?.(currentEditor.getHTML(), currentEditor.getText());
    },
    editorProps: {
      attributes: {
        class: "note-editor-content min-h-[720px] w-full outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor || lastExternalContent.current === content) return;
    lastExternalContent.current = content;

    if (editor.getHTML() !== content) {
      editor.commands.setContent(parseEditorContent(content), {
        emitUpdate: false,
      });
    }
  }, [content, editor]);

  const editorState = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => ({
      canUndo: currentEditor.can().undo(),
      canRedo: currentEditor.can().redo(),
      bold: currentEditor.isActive("bold"),
      italic: currentEditor.isActive("italic"),
      strike: currentEditor.isActive("strike"),
      underline: currentEditor.isActive("underline"),
      code: currentEditor.isActive("code"),
      highlight: currentEditor.isActive("highlight"),
      link: currentEditor.isActive("link"),
      bulletList: currentEditor.isActive("bulletList"),
      orderedList: currentEditor.isActive("orderedList"),
      taskList: currentEditor.isActive("taskList"),
      heading1: currentEditor.isActive("heading", { level: 1 }),
      heading2: currentEditor.isActive("heading", { level: 2 }),
      heading3: currentEditor.isActive("heading", { level: 3 }),
      superscript: currentEditor.isActive("superscript"),
      subscript: currentEditor.isActive("subscript"),
      alignLeft:
        currentEditor.isActive({ textAlign: "left" }) ||
        (!currentEditor.isActive({ textAlign: "center" }) &&
          !currentEditor.isActive({ textAlign: "right" }) &&
          !currentEditor.isActive({ textAlign: "justify" })),
      alignCenter: currentEditor.isActive({ textAlign: "center" }),
      alignRight: currentEditor.isActive({ textAlign: "right" }),
      alignJustify: currentEditor.isActive({ textAlign: "justify" }),
    }),
  });

  const handleLink = () => {
    if (!editor) return;
    const href: unknown = editor.getAttributes("link").href;
    const previousUrl = typeof href === "string" ? href : "";
    const url = window.prompt("Enter a link URL:", previousUrl);

    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const handleImage = () => {
    if (!editor) return;
    const url = window.prompt("Enter an image URL:");
    if (!url?.trim()) return;
    editor.chain().focus().setImage({ src: url.trim() }).run();
  };

  if (!editor || !editorState) return null;

  const canEdit = editor.isEditable && editable;
  const headings: { level: 1 | 2 | 3; Icon: typeof Heading1; active: boolean }[] = [
    { level: 1, Icon: Heading1, active: editorState.heading1 },
    { level: 2, Icon: Heading2, active: editorState.heading2 },
    { level: 3, Icon: Heading3, active: editorState.heading3 },
  ];

  return (
    <div>
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="sticky top-0 z-10 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-gray-200 bg-white px-3 py-2"
      >
        <ToolbarGroup>
          <ToolbarButton
            title="Undo"
            disabled={!canEdit || !editorState.canUndo}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            disabled={!canEdit || !editorState.canRedo}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 size={18} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          {headings.map(({ level, Icon, active }) => (
            <ToolbarButton
              key={level}
              title={`Heading ${level}`}
              active={active}
              disabled={!canEdit}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level }).run()
              }
            >
              <Icon size={18} />
            </ToolbarButton>
          ))}
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            title="Bulleted list"
            active={editorState.bulletList}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            active={editorState.orderedList}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Checklist"
            active={editorState.taskList}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleTaskList().run()}
          >
            <ListTodo size={18} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            title="Bold"
            active={editorState.bold}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editorState.italic}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Strikethrough"
            active={editorState.strike}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Underline"
            active={editorState.underline}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Inline code"
            active={editorState.code}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <Code size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Highlight"
            active={editorState.highlight}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
          >
            <Highlighter size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Superscript"
            active={editorState.superscript}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
          >
            <SuperscriptIcon size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Subscript"
            active={editorState.subscript}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().toggleSubscript().run()}
          >
            <SubscriptIcon size={18} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            title="Align left"
            active={editorState.alignLeft}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <TextAlignStart size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Align center"
            active={editorState.alignCenter}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <TextAlignCenter size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Align right"
            active={editorState.alignRight}
            disabled={!canEdit}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <TextAlignEnd size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Justify"
            active={editorState.alignJustify}
            disabled={!canEdit}
            onClick={() =>
              editor.chain().focus().setTextAlign("justify").run()
            }
          >
            <TextAlignJustify size={18} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            title="Add or edit link"
            active={editorState.link}
            disabled={!canEdit}
            onClick={handleLink}
          >
            <LinkIcon size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Remove link"
            disabled={!canEdit || !editorState.link}
            onClick={() => editor.chain().focus().unsetLink().run()}
          >
            <LinkOff size={18} />
          </ToolbarButton>
          <ToolbarButton
            title="Add image"
            disabled={!canEdit}
            onClick={handleImage}
          >
            <ImagePlus size={18} />
          </ToolbarButton>
        </ToolbarGroup>
      </div>
      <div className="mx-auto w-full max-w-[760px] px-6 py-12 sm:px-10 sm:py-16">
        {children}
        <EditorContent editor={editor} className="note-editor" />
      </div>
    </div>
  );
};
