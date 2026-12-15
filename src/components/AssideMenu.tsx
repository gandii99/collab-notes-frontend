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

const AssideMenu = () => {
  const { user, logout } = useAuth();
  const isAuthenticated = !!user;

  return (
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
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer text-gray-300 flex items-center gap-2">
          <SvgTag />
          Tags
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-blue-400" />
          Finance
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-red-400" /> Health
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-blue-400" /> Ideas
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-orange-400" /> Shopping
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-green-400" /> Travel
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-pink-400" /> Recipes
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center gap-2">
          <SvgHashtag className="h-4 w-4 text-yellow-400" /> Work
        </li>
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
  );
};

export default AssideMenu;
