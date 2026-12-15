import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";
import SvgSettings from "./svg-icons/SvgSettings";
import SvgSun from "./svg-icons/SvgSun";
import SvgTag from "./svg-icons/SvgTag";
import SvgHashtag from "./svg-icons/SvgHashtag";
import SvgAdd from "./svg-icons/SvgAdd";
import SvgLogout from "./svg-icons/SvgLogout";
import SvgNotes from "./svg-icons/SvgNotes";
import SvgTrash from "./svg-icons/SvgTrash";
import { useGetUserTagsQuery } from "../services/query/notes";
import clsx from "clsx";
import MyButton from "./buttons/MyButton";
import {
  useCreateUserTagMutation,
  useUpdateUserTagMutation,
} from "../services/mutation/notes";
import { useState } from "react";

const AssideMenu = () => {
  const { user, logout } = useAuth();
  const isAuthenticated = !!user;

  const dafaultTagNamePlaceholder = "Finance";
  const defaultTagTextColor = "#4A5565";
  const defaultTagBackgroundColor = "#F3F4F6";
  const [tagName, setTagName] = useState("");
  const [isModalActive, setIsModalActive] = useState(false);
  const [tagTextColor, setTagTextColor] = useState(defaultTagTextColor);
  const [tagBackgroundColor, setTagBackgroundColor] = useState(
    defaultTagBackgroundColor,
  );
  const [newTag, setNewTag] = useState<string | null>(null);

  const {
    data: userTagsData,
    isLoading: isUserTagsLoading,
    isSuccess: isUserTagsSuccess,
    error: userTagsError,
  } = useGetUserTagsQuery();

  const {
    mutate: createUserTagMutation,
    isPending: isCreateUserTagMutationPending,
  } = useCreateUserTagMutation({
    onSuccess: () => {
      setTagName("");
      setTagTextColor(defaultTagTextColor);
      setTagBackgroundColor(defaultTagBackgroundColor);
      setNewTag(null);
    },
  });
  const {
    mutate: updateUserTagMutation,
    isPending: isUpdateUserTagMutationPending,
  } = useUpdateUserTagMutation({
    onSuccess: () => {
      setTagName("");
      setTagTextColor(defaultTagTextColor);
      setTagBackgroundColor(defaultTagBackgroundColor);
      setNewTag(null);
    },
  });

  if (isUserTagsLoading) return <div className="p-4">Ładowanie...</div>;
  if (!isUserTagsSuccess) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania tagów: {userTagsError?.message}
      </div>
    );
  }
  console.log("userTagsData", userTagsData);
  const userTags = userTagsData;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTag) return;
    // tagName
    // tagTextColor
    // tagBackgroundColor
    if (!tagName) {
      return;
    }
    if (newTag === "NEW") {
      createUserTagMutation({
        name: tagName,
        textColor: tagTextColor,
        backgroundColor: tagBackgroundColor,
      });
    } else {
      updateUserTagMutation({
        id: newTag,
        name: tagName,
        textColor: tagTextColor,
        backgroundColor: tagBackgroundColor,
      });
    }
  };

  return (
    <>
      <div className="w-64 h-screen bg-gray-800 text-white flex flex-col">
        <div className="p-4 text-lg font-bold">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            📝 Collab Notes
          </Link>
        </div>

        <ul className="flex flex-col space-y-2 p-4 border-t border-gray-600 ">
          <NavLink to="notes/create">
            <li className="flex justify-start items-center gap-4 hover:bg-gray-700 p-2 rounded cursor-pointer border-1 border-dashed rounded-xl">
              <SvgAdd className="h-5 w-5 ml-2" />
              <div> New Note</div>
            </li>
          </NavLink>
          {isAuthenticated && (
            <Link to="/notes" className="">
              <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
                {/*  */}
                <SvgNotes /> All Notes
                {/*  */}
              </li>
            </Link>
          )}
          <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
            {" "}
            <SvgTrash />
            Trash
          </li>
        </ul>

        <ul className="flex flex-col space-y-2 p-4 border-t border-gray-600 flex-grow">
          {/* <NavLink to="notes/create"> */}
          <li
            className="flex justify-start items-center gap-4 hover:bg-gray-700 p-2 rounded cursor-pointer border-1 border-dashed rounded-xl"
            onClick={() => setIsModalActive((e) => !e)}
          >
            <SvgAdd className="h-5 w-5 ml-2" />
            <div> New Tag</div>
          </li>
          {/* </NavLink> */}
          <li className="hover:bg-gray-700 p-2 rounded cursor-pointer text-gray-300 flex items-center gap-2">
            <SvgTag />
            Tags
          </li>

          {userTags.map((tag) => (
            <li
              key={tag.id}
              className={clsx([
                "flex justify-between hover:bg-gray-700 p-2 rounded cursor-pointer text-gray-300 flex items-center gap-2",
              ])}
            >
              <div className="flex gap-x-2">
                <SvgHashtag
                  className="w-5 h-5"
                  style={{ color: tag.textColor }}
                />
                {tag.name}
              </div>
              <div>{1}</div>
            </li>
          ))}
        </ul>

        <ul className="flex flex-col space-y-2 p-4 border-t border-gray-600">
          <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
            {user?.email && (
              <div className="text-gray-700">
                <span className="font-semibold">{user?.email}</span>
              </div>
            )}
          </li>
          <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
            <SvgSun />
            Light
          </li>
          <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
            <SvgSettings />
            Settings
          </li>
          <li
            className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2"
            onClick={() => logout()}
          >
            <SvgLogout />
            Sign Out
          </li>
        </ul>
      </div>
      {/* <div className="absolute top-[50%] left-[50%] h-[200px] w-[200px] bg-red-500"> */}
      {isModalActive && (
        <div
          id="default-modal"
          tabIndex={-1}
          aria-hidden="true"
          className="bg-gray-500/50 overflow-y-auto overflow-x-hidden  fixed z-50 justify-center items-center w-full  h-[calc(100%)] "
        >
          <div className="relative top-1/2 left-1/2 -translate-1/2 p-4 w-full max-w-2xl max-h-full bg-gray-100 rounded-2xl">
            <div className="flex items-center justify-between border-b border-default pb-4 md:pb-5">
              <h3 className="text-lg font-medium text-heading">New Tag</h3>
              <button
                type="button"
                className="cursor-pointer text-body bg-transparent hover:bg-neutral-tertiary hover:text-heading rounded-base text-sm w-9 h-9 ms-auto inline-flex justify-center items-center"
                data-modal-hide="default-modal"
                onClick={() => setIsModalActive(false)}
              >
                <svg
                  className="w-5 h-5"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18 17.94 6M18 18 6.06 6"
                  />
                </svg>
                <span className="sr-only">Close modal</span>
              </button>
            </div>
            {/* <!-- Modal body --> */}
            <div className="space-y-4 md:space-y-6 py-4 md:py-6 ">
              <section className="flex gap-x-2 gap-y-2 ">
                {userTags.map((tag) => (
                  <div
                    key={tag.id}
                    className={clsx([
                      "px-2 py-1 rounded cursor-pointer flex items-center gap-1 border rounded-xl",
                    ])}
                    style={{
                      color: newTag === tag.id ? tagTextColor : tag.textColor,
                      backgroundColor:
                        newTag === tag.id
                          ? tagBackgroundColor
                          : tag.backgroundColor,
                      borderColor:
                        newTag === tag.id ? tagTextColor : tag.textColor,
                    }}
                    onClick={() => {
                      setTagName(tag.name);
                      setTagTextColor(tag.textColor);
                      setTagBackgroundColor(tag.backgroundColor);
                      setNewTag(tag.id);
                    }}
                  >
                    <SvgHashtag className="w-4 h-4" />
                    {newTag === tag.id ? tagName : tag.name}
                  </div>
                ))}
                {newTag == "NEW" ? (
                  <div
                    className={clsx([
                      "px-2 py-1 rounded cursor-pointer flex items-center gap-1 border rounded-xl",
                    ])}
                    style={{
                      color: tagTextColor,
                      backgroundColor: tagBackgroundColor,
                      borderColor: tagTextColor,
                    }}
                  >
                    <SvgHashtag className="w-4 h-4" />
                    {tagName || dafaultTagNamePlaceholder}
                  </div>
                ) : (
                  <div
                    className={clsx([
                      "px-2 py-1 cursor-pointer flex items-center gap-1 border rounded-xl",
                    ])}
                    onClick={() => {
                      console.log("xxxx");
                      setTagName("");
                      setTagTextColor(defaultTagTextColor);
                      setTagBackgroundColor(defaultTagBackgroundColor);
                      setNewTag((e) => "NEW");
                    }}
                  >
                    <SvgAdd className="w-4 h-4" /> New Tag
                  </div>
                )}
              </section>
              {newTag && (
                <section className="flex border-t ">
                  <form onSubmit={handleSubmit} className="w-full">
                    <div className="flex flex-col ">
                      <label>
                        <p className="block text-sm font-medium text-gray-500">
                          Tag name
                        </p>
                        <input
                          type="text"
                          value={tagName}
                          placeholder={dafaultTagNamePlaceholder}
                          onChange={(e) => setTagName(e.currentTarget.value)}
                          className="  bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2 placeholder:text-gray-300 disabled:bg-gray-100 "
                        />
                      </label>
                      <label>
                        <p className="block text-sm font-medium text-gray-500">
                          Text and border color
                        </p>
                        <input
                          type="color"
                          value={tagTextColor}
                          onChange={(e) =>
                            setTagTextColor(e.currentTarget.value)
                          }
                        />
                      </label>
                      <label>
                        <p className="block text-sm font-medium text-gray-500">
                          Background color
                        </p>

                        <input
                          type="color"
                          value={tagBackgroundColor}
                          onChange={(e) =>
                            setTagBackgroundColor(e.currentTarget.value)
                          }
                        />
                      </label>
                    </div>
                    <div className="flex gap-x-2 justify-end mt-8 border-t py-4">
                      <MyButton
                        className="cursor-pointer"
                        type="submit"
                        disabled={
                          isCreateUserTagMutationPending ||
                          isUpdateUserTagMutationPending
                        }
                      >
                        {" "}
                        {newTag === "NEW" ? "Add" : "Save"}
                      </MyButton>
                      <MyButton
                        className="cursor-pointer"
                        type="submit"
                        disabled={
                          isCreateUserTagMutationPending ||
                          isUpdateUserTagMutationPending
                        }
                        kind="dangerOutline"
                        onClick={() => setNewTag(null)}
                      >
                        {" "}
                        Cancel
                      </MyButton>
                    </div>
                  </form>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AssideMenu;
