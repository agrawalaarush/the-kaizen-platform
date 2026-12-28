import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { X } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

function Sidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, setUser } =
    useAuth();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    navigate("/", {
      replace: true,
    });
  };

  const getLinkClass = (path) =>
    location.pathname === path
      ? "block bg-indigo-50 text-[#1A56DB] rounded-lg px-3 py-2 text-sm mb-1"
      : "block px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-lg";

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
        />
      )}

    <nav
      aria-label="Main"
      onClick={(e) => e.target.closest("a, button") && onClose()}
      className={`w-[240px] md:w-[220px] shrink-0 h-dvh fixed md:sticky top-0 left-0 z-40 bg-white border-r border-gray-200 flex-col overflow-y-auto ${
        open ? "flex" : "hidden md:flex"
      }`}
    >

      {/* Logo */}
<div className="flex items-center justify-between px-4 py-5">
        <Link to="/" className="text-sm">
          <Logo />
        </Link>

        <button
          type="button"
          aria-label="Close menu"
          className="p-1 text-gray-500 md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Menu */}
      <div className="px-3">

        <Link
          to="/"
          className={getLinkClass("/")}
        >
          Dashboard
        </Link>

        {/* Employee + Reviewer */}
        {user?.role !== "Admin" && (
          <>
            <Link
              to="/submit-idea"
              className={getLinkClass(
                "/submit-idea"
              )}
            >
              Submit Idea
            </Link>

            <Link
              to="/my-ideas"
              className={getLinkClass(
                "/my-ideas"
              )}
            >
              My Ideas
            </Link>

            <Link
              to="/volunteered"
              className={getLinkClass(
                "/volunteered"
              )}
            >
              Volunteered
            </Link>
          </>
        )}

        {/* Everyone */}
        <Link
          to="/all-ideas"
          className={getLinkClass(
            "/all-ideas"
          )}
        >
          All Ideas
        </Link>

        {/* Reviewer + Admin */}
        {user?.role !== "Employee" && (
          <>
            <Link
              to="/pending-ideas"
              className={getLinkClass(
                "/pending-ideas"
              )}
            >
              Pending Ideas
            </Link>

            <Link
              to="/reviewed-ideas"
              className={getLinkClass(
                "/reviewed-ideas"
              )}
            >
              My Reviewed Ideas
            </Link>
          </>
        )}

        {/* Admin Only */}
        {user?.role === "Admin" && (
          <>
            <Link
              to="/admin/users"
              className={getLinkClass(
                "/admin/users"
              )}
            >
              Manage Users
            </Link>

            <Link
              to="/admin/categories"
              className={getLinkClass(
                "/admin/categories"
              )}
            >
              Manage Categories
            </Link>

            <Link
              to="/admin/departments"
              className={getLinkClass(
                "/admin/departments"
              )}
            >
              Manage Departments
            </Link>
          </>
        )}

      </div>

      {/* Logout */}
      <div className="mt-auto p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-lg"
        >
          Log out
        </button>
      </div>

    </nav>
    </>
  );
}

export default Sidebar;