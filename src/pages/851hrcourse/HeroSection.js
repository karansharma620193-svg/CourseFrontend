const CourseIntro = () => {
  return (
    <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              Premium Version
            </span>

            <h1 className="mt-3 text-2xl md:text-3xl font-bold">
              The Best DSA + OA + CP Course in India!
            </h1>

            <p className="mt-2 text-sm md:text-base text-indigo-100">
              Master advanced problem solving, company OAs, CP and
              FAANG/PBC-level interview problems.
            </p>
          </div>

          <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 text-2xl">
            🚀
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 md:p-8 space-y-6">
        {/* Problem */}
        <div className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xl">
            ⚠️
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Why standard DSA preparation is not enough
            </h2>

            <p className="mt-2 leading-7 text-gray-600">
              Students often practice standard DSA sheets and easy DSA patterns
              on LeetCode/GFG. However, company OAs can contain hard, unseen,
              story-based problems, while FAANG/PBC-level interviews may twist
              familiar DSA concepts or introduce completely new problems.
            </p>
          </div>
        </div>

        {/* Solution */}
        <div className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-xl">
            🎯
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              What this Premium Course offers
            </h2>

            <p className="mt-2 leading-7 text-gray-600">
              This 800+ hour premium course covers
              <span className="font-semibold text-indigo-600">
                {" "}
                1258+ different patterns
              </span>{" "}
              designed to help you tackle company OA, CP and FAANG-level
              interview problems.
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-2xl font-bold text-indigo-600">800+</p>
                <p className="text-sm text-gray-600">Hours of Content</p>
              </div>

              <div className="rounded-xl bg-purple-50 p-4">
                <p className="text-2xl font-bold text-purple-600">1258+</p>
                <p className="text-sm text-gray-600">Patterns Covered</p>
              </div>

              <div className="rounded-xl bg-orange-50 p-4">
                <p className="text-2xl font-bold text-orange-600">CP</p>
                <p className="text-sm text-gray-600">Competitive Problems</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Starting Point */}
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">📌</span>

            <div>
              <h3 className="font-semibold text-gray-900">
                Recommended Starting Point
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-700">
                Search for{" "}
                <span className="font-semibold text-indigo-600">
                  Hashing / Prefix-Sum / Suffix-Sum
                </span>{" "}
                below and complete these topics before moving to other sections.
              </p>
            </div>
          </div>
        </div>

        {/* Mentor Note */}
        <div className="rounded-xl bg-gray-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">📌</span>

            <p className="text-sm leading-6 text-gray-700">
              <span className="font-semibold text-gray-900">Kumar K</span>{" "}
              created this list based on experience with thousands of coding
              assessments and interviews, focusing on concepts and patterns
              frequently encountered in OA, CP and FAANG-level interviews.
            </p>
          </div>
        </div>

        {/* Beginner Warning */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">👨‍💻</span>

            <div>
              <h3 className="font-semibold text-gray-900">
                Are you a DSA beginner?
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-700">
                If you are new to DSA and coding, complete the beginner roadmap
                first. These sessions are designed for students who already have
                a foundation in DSA.
              </p>

              <p className="mt-2 text-sm font-medium text-blue-700">
                Not sure if you're ready? Ask your mentor about your current
                coding level.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CourseIntro;
