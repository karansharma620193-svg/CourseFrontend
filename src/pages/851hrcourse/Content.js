import { useEffect, useMemo, useState } from "react";

const CourseTable = () => {
  const [course, setCourse] = useState(null);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch JSON
  useEffect(() => {
    fetch("/course.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load course.json");
        }

        return res.json();
      })
      .then((data) => {
        setCourse(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Search
  const filteredRows = useMemo(() => {
    if (!course) return [];

    const keyword = search.toLowerCase().trim();

    if (!keyword) {
      return course.rows;
    }

    return course.rows.filter((row) =>
      row.topic.toLowerCase().includes(keyword),
    );
  }, [course, search]);

  const toggleRow = (index) => {
    setExpanded(expanded === index ? null : index);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-gray-500">Loading course...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        <h2 className="font-semibold">Failed to load course</h2>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Course Header */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white shadow-lg">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                PREMIUM COURSE
              </span>

              <h1 className="mt-3 text-2xl font-bold md:text-3xl">
                {course.title}
              </h1>

              <p className="mt-2 text-indigo-100">
                DSA + OA + Competitive Programming
              </p>
            </div>

            <div className="rounded-xl bg-white/10 px-5 py-4 text-center">
              <p className="text-2xl font-bold">{course.rows.length}</p>

              <p className="text-sm text-indigo-100">Topics</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-5 rounded-xl border bg-white p-4 shadow-sm">
          <div className="relative">
            <input
              type="text"
              placeholder="Search topic... e.g. Hashing"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 pl-11 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <svg
              className="absolute left-4 top-3.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
              />
            </svg>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Showing {filteredRows.length} of {course.rows.length} topics
          </p>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Desktop Header */}
          <div className="hidden grid-cols-12 bg-gray-100 px-5 py-4 text-sm font-semibold text-gray-700 md:grid">
            <div className="col-span-1">#</div>

            <div className="col-span-5">Topic</div>

            <div className="col-span-2 text-center">Sessions</div>

            <div className="col-span-2 text-center">Questions</div>

            <div className="col-span-2 text-center">Solutions</div>
          </div>

          {/* Rows */}
          {filteredRows.map((row, index) => {
            const isExpanded = expanded === index;

            return (
              <div key={index} className="border-t border-gray-200">
                {/* Main Row */}
                <div
                  onClick={() => toggleRow(index)}
                  className="grid cursor-pointer grid-cols-1 gap-3 px-5 py-4 transition hover:bg-gray-50 md:grid-cols-12 md:items-center"
                >
                  {/* Number */}
                  <div className="hidden text-sm font-medium text-gray-400 md:col-span-1 md:block">
                    {index + 1}
                  </div>

                  {/* Topic */}
                  <div className="md:col-span-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 text-gray-400">
                        {isExpanded ? "▼" : "▶"}
                      </span>

                      <div>
                        <p className="whitespace-pre-line font-semibold text-gray-900">
                          {row.topic}
                        </p>

                        <p className="mt-1 text-xs text-gray-400 md:hidden">
                          Topic {index + 1}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Session Count */}
                  <div className="flex items-center justify-between md:col-span-2 md:justify-center">
                    <span className="text-sm text-gray-500 md:hidden">
                      Sessions
                    </span>

                    <Badge count={row.session?.length || 0} type="blue" />
                  </div>

                  {/* Question Count */}
                  <div className="flex items-center justify-between md:col-span-2 md:justify-center">
                    <span className="text-sm text-gray-500 md:hidden">
                      Questions
                    </span>

                    <Badge count={row.questions?.length || 0} type="purple" />
                  </div>

                  {/* Solution Count */}
                  <div className="flex items-center justify-between md:col-span-2 md:justify-center">
                    <span className="text-sm text-gray-500 md:hidden">
                      Solutions
                    </span>

                    <Badge count={row.solutions?.length || 0} type="green" />
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && <TopicDetails row={row} />}
              </div>
            );
          })}

          {/* No Results */}
          {filteredRows.length === 0 && (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl">🔍</div>

              <h3 className="mt-3 font-semibold text-gray-900">
                No topics found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try searching for another topic.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------
// Topic Details
// -----------------------------------------

const TopicDetails = ({ row }) => {
  return (
    <div className="border-t bg-gray-50 px-5 py-6">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Sessions */}
        <LinkSection
          title="Sessions"
          icon="🎥"
          items={row.session}
          emptyText="No sessions available"
        />

        {/* Questions */}
        <LinkSection
          title="Questions"
          icon="📝"
          items={row.questions}
          emptyText="No questions available"
        />

        {/* Solutions */}
        <LinkSection
          title="Solutions"
          icon="💡"
          items={row.solutions}
          emptyText="No solutions available"
        />
      </div>
    </div>
  );
};

// -----------------------------------------
// Links
// -----------------------------------------

const LinkSection = ({ title, icon, items = [], emptyText }) => {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span>{icon}</span>

        <h3 className="font-semibold text-gray-900">{title}</h3>

        <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed bg-white p-4 text-sm text-gray-400">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <a
              key={index}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 transition hover:border-indigo-300 hover:bg-indigo-50"
            >
              <span className="mt-0.5 text-indigo-500">🔗</span>

              <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">
                {item.title}
              </span>

              <span className="ml-auto text-gray-400">↗</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

// -----------------------------------------
// Badge
// -----------------------------------------

const Badge = ({ count, type }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[type]}`}
    >
      {count}
    </span>
  );
};

export default CourseTable;
