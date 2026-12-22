
export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="flex w-full max-w-xs flex-col items-center">

        {/* Spinner */}
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-gray-200 border-t-green-600" />

          <div className="h-2 w-2 rounded-full bg-green-600" />
        </div>

        {/* Loading Text */}
        <h2 className="mt-7 text-base font-semibold tracking-wide text-gray-800">
          Loading
          <span className="inline-flex w-7 overflow-hidden text-green-600">
            <span className="animate-pulse">...</span>
          </span>
        </h2>

        <p className="mt-2 text-center text-sm text-gray-400">
          Please wait while we prepare everything for you.
        </p>

        {/* Progress Animation */}
        <div className="mt-7 h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-1/3 animate-[loading_1.5s_ease-in-out_infinite] rounded-full bg-green-600" />
        </div>

        <style>{`
          @keyframes loading {
            0% {
              transform: translateX(-120%);
            }
            100% {
              transform: translateX(350%);
            }
          }
        `}</style>

      </div>
    </main>
  );
}
