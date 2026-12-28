import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ClipboardCheck, PenLine, Settings } from "lucide-react";

import {
  loginDemo,
  loginUser,
} from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import AuthField from "../../components/AuthField";
import AuthLayout from "../../components/AuthLayout";

const DEMO_ROLES = [
  ["Employee", "Submit ideas and volunteer", PenLine],
  ["Reviewer", "Approve ideas and track progress", ClipboardCheck],
  ["Admin", "See analytics and users", Settings],
];

function LoginPage({ onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState("");

  const navigate = useNavigate();
  const { setUser, setInactiveInfo } = useAuth();

  const signIn = async (name, request) => {
    setPending(name);

    try {
      const data = await request();

      localStorage.setItem("token", data.token);
      setUser(data.user);
      navigate("/", { replace: true });
    } catch (error) {
      const response = error.response?.data;

      if (response?.inactive) {
        setInactiveInfo(response);
        return;
      }

      toast.error(
        response?.message ||
          "Couldn't reach the server. Try again shortly."
      );
    } finally {
      setPending("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    signIn("form", () => loginUser(email, password));
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Try the demo</h2>

      <p className="mt-1 text-gray-600">
        Pick a role. No sign-up needed, and sample data resets regularly.
      </p>

      <div className="mt-5 border border-gray-300 rounded-xl divide-y divide-gray-200 overflow-hidden">
        {DEMO_ROLES.map(([role, description, Icon]) => (
          <button
            key={role}
            type="button"
            disabled={Boolean(pending)}
            onClick={() => signIn(role, () => loginDemo(role))}
            className="w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-blue-50 focus-visible:-outline-offset-2 disabled:opacity-60 transition-colors"
          >
            <Icon size={20} className="shrink-0 text-[#1A56DB]" />

            <span>
              <span className="block font-bold">
                {pending === role ? "Opening demo..." : role}
              </span>
              <span className="block text-sm text-gray-600">
                {description}
              </span>
            </span>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 pt-8 border-t border-gray-200"
      >
        <h2 className="text-lg font-bold mb-4">Sign in to your account</h2>

        <AuthField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <AuthField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />

        <button
          type="submit"
          disabled={Boolean(pending)}
          className="w-full bg-[#1A56DB] text-white font-medium py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          {pending === "form" ? "Signing in..." : "Sign in"}
        </button>

        <p className="mt-4 text-sm text-gray-600">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-[#1A56DB] font-medium hover:underline"
          >
            Create one
          </button>
        </p>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
