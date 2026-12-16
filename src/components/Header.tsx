import { Link } from "react-router-dom";
import clsx from "clsx";

export const Header: React.FC = () => {
  return (
    <div className={clsx("flex justify-between items-center px-6 h-16")}>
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
    </div>
  );
};
