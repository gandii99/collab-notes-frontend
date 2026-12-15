import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../shared/auth/useAuth";
import clsx from "clsx";

export const Header: React.FC = () => {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  const [searchParams, setSearchParams] = useSearchParams();

  console.log("Header user:", user);

  return (
    <div
      className={clsx(
        "flex items-center  px-6 h-16",
        isAuthenticated ? "justify-center" : "justify-between",
      )}
    >
      {!isAuthenticated && (
        <>
          <Link to="/" className="text-2xl font-bold text-blue-600">
            📝 Collab Notes
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/signin"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Sign In
            </Link>
          </div>
        </>
      )}

      {isAuthenticated && (
        <input
          type="text"
          placeholder="Search notes..."
          className="px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-[550px]"
          value={searchParams.get("query") || ""}
          onChange={(e) => {
            const query = e.target.value;
            setSearchParams((prev) => {
              prev.set("query", query);
              return prev;
            });
          }}
        />
      )}
    </div>
  );
};
