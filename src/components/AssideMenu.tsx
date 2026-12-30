import { Link, NavLink, useSearchParams } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";
import SvgSettings from "./svg-icons/SvgSettings";
import SvgSun from "./svg-icons/SvgSun";
import SvgTag from "./svg-icons/SvgTag";
import SvgHashtag from "./svg-icons/SvgHashtag";
import SvgAdd from "./svg-icons/SvgAdd";
import SvgLogout from "./svg-icons/SvgLogout";
import SvgNotes from "./svg-icons/SvgNotes";
import SvgTrash from "./svg-icons/SvgTrash";
import clsx from "clsx";
import SvgArrow from "./svg-icons/SvgArrow";
import type { UserTagType } from "../types/note";
import SvgBurgerMenu from "./svg-icons/SvgBurgerMenu";

const AssideMenuAddButton = ({
  title,
  isMenuExpanded,
  onClick,
}: {
  title: string;
  isMenuExpanded: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}) => {
  return (
    <button
      className={clsx([
        "flex items-center gap-2 hover:bg-gray-700 py-2 px-3  cursor-pointer border border-dashed rounded-xl w-full",
        !isMenuExpanded ? "justify-center" : "justify-start",
      ])}
      onClick={onClick}
    >
      <SvgAdd className="h-4 w-4" />
      {isMenuExpanded && <div>{title}</div>}
    </button>
  );
};

const AssideMenuButton = ({
  title,
  key,
  isMenuExpanded,
  svg,
  count,
  onClick,
}: {
  title: string;
  isMenuExpanded: boolean;
  svg: React.ReactNode;
  key?: string;
  count?: number;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}) => {
  return (
    <button
      key={key}
      className={clsx([
        "flex hover:bg-gray-700 p-2 rounded cursor-pointer items-center gap-2 w-full",
        !isMenuExpanded ? "justify-center" : "justify-between",
      ])}
      onClick={onClick}
    >
      <div className="flex items-center gap-x-2">
        {svg}
        {isMenuExpanded && <span>{title}</span>}
      </div>
      {isMenuExpanded && <div>{count}</div>}
    </button>
  );
};

const AssideMenu = ({
  userTags,
  isMenuExpanded,
  setIsMenuExpanded,
  setIsMenuOpen,
}: {
  userTags: UserTagType[];

  isMenuExpanded: boolean;
  setIsMenuExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { user, logout } = useAuth();
  console.log("user asside", user);
  const isAuthenticated = !!user;
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <div
      className={clsx([
        " h-screen bg-gray-800 text-white flex flex-col",
        !isMenuExpanded ? "" : "w-64",
      ])}
    >
      <div
        className={clsx([
          "flex items-center text-lg font-bold",
          !isMenuExpanded ? "justify-center p-2" : "justify-between p-4",
        ])}
      >
        <Link to="/" className="text-2xl font-bold text-blue-600">
          📝
          {isMenuExpanded && <span>Collab Notes</span>}
        </Link>
        <div className="flex flex-col">
          <button
            className={clsx([
              "flex justify-center items-center cursor-pointer bg-gray-800 h-8 w-8",
              !isMenuExpanded
                ? "absolute left-14 top-0"
                : "absolute left-56 top-0",
            ])}
            onClick={() => setIsMenuOpen(false)}
          >
            <SvgBurgerMenu className={clsx(["w-5 h-5 "])} />
          </button>
          <button
            className={clsx([
              "flex justify-center items-center cursor-pointer bg-gray-800 h-8 w-8 border-t border-gray-700",
              !isMenuExpanded
                ? "absolute left-14 top-8"
                : "absolute left-56 top-8",
            ])}
            onClick={() => setIsMenuExpanded((prev) => !prev)}
          >
            <SvgArrow
              className={clsx([
                "w-5 h-5 ",
                !isMenuExpanded ? "rotate-90" : "-rotate-90",
              ])}
            />
          </button>
        </div>
      </div>

      <div
        className={clsx([
          "flex flex-col space-y-2 border-t border-gray-600 ",
          !isMenuExpanded ? "p-2" : "p-4",
        ])}
      >
        <NavLink to="notes/create">
          <AssideMenuAddButton
            key={"New Note"}
            title={"New Note"}
            isMenuExpanded={isMenuExpanded}
          />
        </NavLink>
        {isAuthenticated && (
          <Link to="/notes" className="">
            <AssideMenuButton
              isMenuExpanded={isMenuExpanded}
              title="All Notes"
              svg={<SvgNotes />}
            />
          </Link>
        )}

        <AssideMenuButton
          isMenuExpanded={isMenuExpanded}
          title="Trash"
          svg={<SvgTrash />}
        />
      </div>

      <ul
        className={clsx([
          "flex flex-col space-y-2 border-t border-gray-600 flex-grow",
          !isMenuExpanded ? "p-2" : "p-4",
        ])}
      >
        <AssideMenuButton
          svg={<SvgTag />}
          title="Tags"
          isMenuExpanded={isMenuExpanded}
        />

        {/* <NavLink to="?user-tags"> */}
        <AssideMenuAddButton
          key={"New Tag"}
          title="New Tag"
          isMenuExpanded={isMenuExpanded}
          onClick={() => {
            console.log("click");

            searchParams.set("modal-tags", "");
            setSearchParams(searchParams);
            console.log("halo");
          }}
        />
        {/* </NavLink> */}

        {userTags.map((tag) => (
          <AssideMenuButton
            isMenuExpanded={isMenuExpanded}
            key={tag.id}
            svg={
              <SvgHashtag
                className="w-5 h-5"
                style={{ color: tag.textColor }}
              />
            }
            title={tag.name}
          />
        ))}
      </ul>

      {isMenuExpanded && (
        <div className="flex justify-center text-gray-400 overflow-hidden px-1">
          {user?.email}
        </div>
      )}
      <ul
        className={clsx([
          "flex flex-col space-y-2 border-t border-gray-600",
          !isMenuExpanded ? "p-2" : "p-4",
        ])}
      >
        <AssideMenuButton
          isMenuExpanded={isMenuExpanded}
          svg={<SvgSun />}
          title="Light"
        />
        <Link to="/settings">
          <AssideMenuButton
            isMenuExpanded={isMenuExpanded}
            svg={<SvgSettings />}
            title="Settings"
          />
        </Link>
        <AssideMenuButton
          isMenuExpanded={isMenuExpanded}
          svg={<SvgLogout />}
          title="Sign Out"
          onClick={() => logout()}
        />
      </ul>
    </div>
  );
};

export default AssideMenu;
