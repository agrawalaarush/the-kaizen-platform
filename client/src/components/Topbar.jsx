import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Topbar({ onOpenMenu }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onOpenMenu}
          className="p-1 text-gray-600 md:hidden"
        >
          <Menu size={22} />
        </button>

      <p
  onClick={() => navigate("/")}
  className="truncate text-base font-medium text-gray-900 cursor-pointer hover:text-[#1A56DB] transition-colors"
>
  Hello, {user?.name}
</p>
      </div>

      {user?.role !== "Admin" && (
        <button
  onClick={() => navigate("/submit-idea")}
  className="shrink-0 flex items-center gap-2 bg-[#1A56DB] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all duration-200"
>
  <span className="text-lg leading-none">+</span>
  <span>New Idea</span>
</button>
      )}
    </div>
  );
}

export default Topbar;