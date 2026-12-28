import { useState } from "react";
import toast from "react-hot-toast";

import { registerUser } from "../../services/authService";
import AuthField from "../../components/AuthField";
import AuthLayout from "../../components/AuthLayout";

function RegisterPage({ onSwitchToLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setSubmitting(true);

    try {
      await registerUser(email, password);
      toast.success("Account created. Please sign in.");
      onSwitchToLogin();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Couldn't reach the server. Try again shortly."
      );
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit}>
        <h2 className="text-2xl font-bold mb-5">Create an account</h2>

        <AuthField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <AuthField
          label="Password (at least 8 characters)"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={setPassword}
        />

        <AuthField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#1A56DB] text-white font-medium py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>

        <p className="mt-4 text-sm text-gray-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-[#1A56DB] font-medium hover:underline"
          >
            Sign in
          </button>
        </p>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;
