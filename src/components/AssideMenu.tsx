import { Link } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";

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
        <li className="flex justify-start items-center gap-4 hover:bg-gray-700 p-2 rounded cursor-pointer border-1 border-dashed rounded-xl">
          <div className="text-2xl">+</div>
          <div> New Note</div>
        </li>
        {isAuthenticated && (
          <Link to="/notes" className="">
            <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
              {/*  */}
              All Notes
              {/*  */}
            </li>
          </Link>
        )}
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Trash</li>
      </ul>

      <ul className="flex flex-col space-y-2 p-4 border-t border-gray-600 flex-grow">
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer text-gray-300">
          Tags
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
          Finance
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Health</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Ideas</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
          Shopping
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Travel</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
          Recipes
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Work</li>
      </ul>

      <ul className="flex flex-col space-y-2 p-4 border-t border-gray-600">
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
          {user?.email && (
            <div className="text-gray-700">
              <span className="font-semibold">{user?.email}</span>
            </div>
          )}
        </li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Admin</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Light</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">
          Settings
        </li>
        <li
          className="hover:bg-gray-700 p-2 rounded cursor-pointer"
          onClick={() => logout()}
        >
          Sign Out
        </li>
      </ul>
    </div>
  );
};

export default AssideMenu;
