function Loading({ label = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-20 text-gray-500"
    >
      <span className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-[#1A56DB] animate-spin" />
      {label}
    </div>
  );
}

export default Loading;
