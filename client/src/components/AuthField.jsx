function AuthField({ label, onChange, ...inputProps }) {
  return (
    <label className="block mb-4 text-sm font-medium">
      {label}

      <input
        required
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-base font-normal focus:outline-none focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-200"
        {...inputProps}
      />
    </label>
  );
}

export default AuthField;
