function LoadError() {
  return (
    <div
      role="alert"
      className="bg-white border border-gray-200 rounded-xl p-10 text-center"
    >
      <h2 className="text-lg font-semibold text-gray-800">
        This page couldn't load
      </h2>

      <p className="text-gray-500 mt-2">
        Check your connection, then try again.
      </p>

      <button
        onClick={() => window.location.reload()}
        className="mt-6 bg-[#1A56DB] hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
      >
        Try again
      </button>
    </div>
  );
}

export default LoadError;
