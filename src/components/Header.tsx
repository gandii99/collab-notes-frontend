import { Link } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const isAuthenticated = !!user;

  console.log("Header user:", user);

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            📝 Collab Notes
          </Link>
          {user?.email && (
            <div className="text-gray-700">
              Signed in as: <span className="font-semibold">{user?.email}</span>
            </div>
          )}
          <ul className="flex space-x-8 items-center">
            <li>
              <Link
                to="/"
                className="text-gray-700 hover:text-blue-600 transition"
              >
                Home
              </Link>
            </li>
            {isAuthenticated && (
              <li>
                <Link
                  to="/notes"
                  className="text-gray-700 hover:text-blue-600 transition"
                >
                  Notes
                </Link>
              </li>
            )}

            <li>
              {isAuthenticated ? (
                <button
                  onClick={() => logout()}
                  className="bg-red-700 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Logout
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/signin"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};
