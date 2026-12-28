import Logo from "./Logo";

const STAGES = [
  ["Submitted", "Asha, Operations", "“Paper forms wait in trays for up to two days before anyone logs them.”"],
  ["Approved", "Daniel, reviewer", "“Clear saving and low risk. Start with one branch.”"],
  ["In progress", "Tom, volunteer", "Sets up scanning at the mailroom desk."],
  ["Implemented", "", "Post reaches the queue the same morning."],
];

function AuthLayout({ children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.1fr_1fr] bg-white text-[#14213D]">
      <section className="hidden lg:flex flex-col justify-center bg-[#1A56DB] text-white px-16 py-12">
        <div className="max-w-lg">
          <h1 className="text-5xl font-black leading-[1.1] tracking-tight">
            Good ideas shouldn't get lost in a tray.
          </h1>

          <p className="mt-5 text-lg text-blue-100">
            Follow one from the person who noticed the problem to the day it
            was fixed.
          </p>

          <ol className="mt-12">
            {STAGES.map(([stage, who, text], index) => {
              const last = index === STAGES.length - 1;

              return (
                <li key={stage} className="relative pl-10 pb-8 last:pb-0">
                  {!last && (
                    <span className="absolute left-[9px] top-6 bottom-[-4px] w-0.5 bg-blue-300/60" />
                  )}

                  <span
                    className={`absolute left-0 top-1 w-5 h-5 rounded-full border-2 ${
                      last
                        ? "bg-[#FFC83D] border-[#FFC83D]"
                        : "border-blue-200"
                    }`}
                  />

                  <p className="font-bold">
                    {stage}
                    {who && (
                      <span className="font-normal text-blue-200">
                        {" "}
                        by {who}
                      </span>
                    )}
                  </p>

                  <p className="mt-1 text-blue-50">{text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <Logo />
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
