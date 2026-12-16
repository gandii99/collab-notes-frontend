import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import {
  useCreateUserTagMutation,
  useUpdateUserTagMutation,
} from "../services/mutation/notes";
import type { UserTagType } from "../types/note";
import SvgHashtag from "./svg-icons/SvgHashtag";
import SvgAdd from "./svg-icons/SvgAdd";
import SvgCancel from "./svg-icons/SvgCancel";
import MyButton from "./buttons/MyButton";

const DEFAULT_TEXT_COLOR = "#4A5565";
const DEFAULT_BACKGROUND_COLOR = "#F3F4F6";

type TagFormState = {
  name: string;
  textColor: string;
  backgroundColor: string;
};

const DEFAULT_FORM: TagFormState = {
  name: "",
  textColor: DEFAULT_TEXT_COLOR,
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
};

const ModalUserTagManagement = ({
  userTags,
  onClose,
}: {
  userTags: UserTagType[];
  onClose: () => void;
}) => {
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(true);
  const [form, setForm] = useState<TagFormState>(DEFAULT_FORM);

  const tagNameInputRef = useRef<HTMLInputElement>(null);

  const isCreating = selectedTagId === null;

  const resetForm = () => {
    setForm(DEFAULT_FORM);
    setSelectedTagId(null);
    setIsEditing(false);
  };

  const selectTag = (tag: UserTagType) => {
    setSelectedTagId(tag.id);
    setForm({
      name: tag.name,
      textColor: tag.textColor,
      backgroundColor: tag.backgroundColor,
    });
    setIsEditing(true);
  };

  const startCreating = () => {
    setSelectedTagId(null);
    setForm(DEFAULT_FORM);
    setIsEditing(true);
  };

  useEffect(() => {
    if (isEditing) {
      tagNameInputRef.current?.focus();
    }
  }, [isEditing, selectedTagId]);

  const updateForm = (field: keyof TagFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const { mutate: createUserTagMutation, isPending: isCreatingPending } =
    useCreateUserTagMutation({
      onSuccess: resetForm,
    });

  const { mutate: updateUserTagMutation, isPending: isUpdatingPending } =
    useUpdateUserTagMutation({
      onSuccess: resetForm,
    });

  const isPending = isCreatingPending || isUpdatingPending;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const name = form.name.trim();

    if (!name || isPending) return;

    const payload = {
      name,
      textColor: form.textColor,
      backgroundColor: form.backgroundColor,
    };

    if (selectedTagId === null) {
      createUserTagMutation(payload);
    } else {
      updateUserTagMutation({
        id: selectedTagId,
        ...payload,
      });
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      resetForm();
    }

    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tag-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="my-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-gray-100 shadow-xl">
        <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2
            id="tag-modal-title"
            className="text-lg font-semibold text-gray-800"
          >
            Manage tags
          </h2>

          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-200 hover:text-gray-800 disabled:opacity-50 cursor-pointer"
          >
            <SvgCancel />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <section className="flex flex-wrap items-center gap-2">
            {userTags.map((tag) => {
              const isSelected = selectedTagId === tag.id;

              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => selectTag(tag)}
                  disabled={isPending}
                  className={clsx(
                    "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm transition",
                    "cursor-pointer disabled:cursor-not-allowed",
                    isSelected && "ring-2 ring-indigo-400",
                  )}
                  style={{
                    color: isSelected ? form.textColor : tag.textColor,
                    backgroundColor: isSelected
                      ? form.backgroundColor
                      : tag.backgroundColor,
                    borderColor: isSelected ? form.textColor : tag.textColor,
                  }}
                >
                  <SvgHashtag className="h-4 w-4 shrink-0" />
                  {isSelected ? (
                    <input
                      ref={tagNameInputRef}
                      type="text"
                      value={form.name}
                      placeholder="Tag name"
                      maxLength={50}
                      disabled={isPending}
                      onChange={(e) =>
                        updateForm("name", e.currentTarget.value)
                      }
                      onKeyDown={handleInputKeyDown}
                      onClick={(e) => e.stopPropagation()}
                      className="w-28 min-w-0 bg-transparent text-sm outline-none transition-all placeholder:opacity-50 focus:w-40"
                      style={{ color: form.textColor }}
                    />
                  ) : (
                    tag.name
                  )}
                </button>
              );
            })}

            {isCreating && isEditing ? (
              <div
                className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm ring-2 ring-indigo-400"
                style={{
                  color: form.textColor,
                  backgroundColor: form.backgroundColor,
                  borderColor: form.textColor,
                }}
              >
                <SvgHashtag className="h-4 w-4 shrink-0" />

                <input
                  ref={tagNameInputRef}
                  type="text"
                  value={form.name}
                  placeholder="New tag"
                  maxLength={50}
                  disabled={isPending}
                  onChange={(e) => updateForm("name", e.currentTarget.value)}
                  onKeyDown={handleInputKeyDown}
                  className="w-28 min-w-0 bg-transparent text-sm outline-none transition-all placeholder:opacity-50 focus:w-40"
                  style={{ color: form.textColor }}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={startCreating}
                disabled={isPending}
                className="flex cursor-text items-center gap-1.5 rounded-xl border border-dashed border-gray-400 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-200 disabled:opacity-50"
              >
                <SvgAdd className="h-4 w-4" />
                New tag
              </button>
            )}
          </section>

          {isEditing && (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 border-t border-gray-200 pt-5"
            >
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Text/border</span>
                  <input
                    type="color"
                    value={form.textColor}
                    disabled={isPending}
                    onChange={(e) =>
                      updateForm("textColor", e.currentTarget.value)
                    }
                    className="h-9 w-10 cursor-pointer disabled:opacity-50"
                  />
                </label>

                <label className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Background</span>
                  <input
                    type="color"
                    value={form.backgroundColor}
                    disabled={isPending}
                    onChange={(e) =>
                      updateForm("backgroundColor", e.currentTarget.value)
                    }
                    className="h-9 w-10 cursor-pointer disabled:opacity-50"
                  />
                </label>
              </div>

              <footer className="flex justify-end gap-2 border-t border-gray-200 pt-4">
                <MyButton
                  type="button"
                  kind="dangerOutline"
                  disabled={isPending}
                  onClick={resetForm}
                >
                  Cancel
                </MyButton>

                <MyButton
                  type="submit"
                  disabled={isPending || !form.name.trim()}
                >
                  {isPending ? "Saving..." : isCreating ? "Add" : "Save"}
                </MyButton>
              </footer>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalUserTagManagement;
