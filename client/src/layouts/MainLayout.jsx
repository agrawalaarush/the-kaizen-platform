import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useAuth } from "../context/AuthContext";

function MainLayout({ children }) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="flex flex-col flex-1 min-w-0">
        {user.isDemo && (
          <p className="bg-[#FFC83D] text-[#14213D] text-sm text-center px-4 py-2">
            You're in the demo as {user.role}. Sample data is shared and
            resets regularly. Log out to switch roles.
          </p>
        )}

        <Topbar onOpenMenu={() => setMenuOpen(true)} />

        <main className="p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
