import { useEffect, useMemo, useState } from "react";

const CourseTable = () => {
  const [course, setCourse] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH COURSE JSON
  // ==========================================

  useEffect(() => {
    fetch("/course.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Unable to load course.json (${res.status})`);
        }

        return res.json();
      })
      .then((data) => {
        setCourse(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredRows = useMemo(() => {
    if (!course?.rows) {
      return [];
    }

    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return course.rows;
    }

    return course.rows.filter((row) =>
      String(row?.topic || "")
        .toLowerCase()
        .includes(keyword),
    );
  }, [course, search]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />

          <p className="mt-3 text-sm text-gray-500">Loading course...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">Failed to load course</h2>

          <p className="mt-2 text-sm text-red-600">{error}</p>

          <p className="mt-4 text-sm text-gray-600">
            Make sure your file exists here:
          </p>

          <code className="mt-2 block rounded bg-white p-3 text-sm">
            public/course.json
          </code>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-3 py-6 md:px-6 md:py-8">
      <div className="mx-auto max-w-[1500px]">
        {/* ==========================================
            COURSE HEADER
        ========================================== */}

        <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-lg">
          <div className="p-6 md:p-8">
            <div className="mb-3 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold tracking-wide text-white">
              PREMIUM DSA COURSE
            </div>

            <h1 className="text-2xl font-bold leading-tight text-white md:text-4xl">
              {course?.title || "DSA Course"}
            </h1>

            <div className="mt-4 flex flex-wrap gap-3">
              <Stat value={course?.rows?.length || 0} label="Topics" />

              <Stat value="800+" label="Hours" />

              <Stat value="1258+" label="Patterns" />
            </div>
          </div>
        </div>

        {/* ==========================================
            SEARCH AREA
        ========================================== */}

        <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topic... e.g. Hashing"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pl-11 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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

            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-700">
                {filteredRows.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700">
                {course?.rows?.length || 0}
              </span>{" "}
              topics
            </p>
          </div>
        </div>

        {/* ==========================================
            TABLE
        ========================================== */}

        <div className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              {/* ==========================================
                  TABLE HEADER
              ========================================== */}

              <thead>
                <tr className="bg-gray-100">
                  <th className="w-[25%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Major Topic
                  </th>

                  <th className="w-[18%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Session
                    <br />
                    Link
                  </th>

                  <th className="w-[22%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Question
                    <br />
                    Links
                  </th>

                  <th className="w-[12%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Sol
                    <br />
                    (C++)
                  </th>

                  <th className="w-[12%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Sol
                    <br />
                    (Java)
                  </th>

                  <th className="w-[12%] border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                    Sol
                    <br />
                    (Python)
                  </th>
                </tr>
              </thead>

              {/* ==========================================
                  TABLE BODY
              ========================================== */}

              <tbody>
                {filteredRows.map((row, index) => (
                  <TopicRow key={index} row={row} index={index} />
                ))}
              </tbody>
            </table>
          </div>

          {/* ==========================================
              NO RESULTS
          ========================================== */}

          {filteredRows.length === 0 && (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl">🔍</div>

              <h3 className="mt-3 font-semibold text-gray-900">
                No topics found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try another search term.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================================================
// TOPIC ROW
// ==================================================

const TopicRow = ({ row, index }) => {
  const topicParts = String(row?.topic || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const session = Array.isArray(row?.session) ? row.session : [];

  const questions = Array.isArray(row?.questions) ? row.questions : [];

  const solutions = Array.isArray(row?.solutions) ? row.solutions : [];

  return (
    <tr className="transition hover:bg-gray-50">
      {/* ==========================================
          MAJOR TOPIC
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <div className="space-y-1">
          {topicParts.length > 0 ? (
            topicParts.map((part, partIndex) => (
              <div
                key={partIndex}
                className={
                  partIndex === 0
                    ? "font-bold text-gray-900"
                    : "text-sm font-medium text-gray-600"
                }
              >
                {part}
              </div>
            ))
          ) : (
            <span className="text-gray-400">No topic</span>
          )}

          <div className="pt-1 text-xs text-gray-400">Topic #{index + 1}</div>
        </div>
      </td>

      {/* ==========================================
          SESSION
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={session} />
      </td>

      {/* ==========================================
          QUESTIONS
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={questions} />
      </td>

      {/* ==========================================
          C++
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(solutions, "cpp")} />
      </td>

      {/* ==========================================
          JAVA
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(solutions, "java")} />
      </td>

      {/* ==========================================
          PYTHON
      ========================================== */}

      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(solutions, "python")} />
      </td>
    </tr>
  );
};

// ==================================================
// LINK LIST
// ==================================================

const LinkList = ({ items = [] }) => {
  // Make sure items is actually an array
  if (!Array.isArray(items) || items.length === 0) {
    return <span className="text-sm text-gray-400">-</span>;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, index) => {
        if (!item) {
          return null;
        }

        const title =
          typeof item.title === "string" ? item.title.trim() : "Open link";

        const url = cleanUrl(item.url);

        // ==========================================
        // NO URL
        // ==========================================

        if (!url) {
          return (
            <span key={index} className="text-sm leading-5 text-gray-600">
              {title || "-"}
            </span>
          );
        }

        // ==========================================
        // VALID URL
        // ==========================================

        return (
          <a
            key={index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-1.5 text-sm font-medium leading-5 text-blue-600 transition hover:text-blue-800 hover:underline"
          >
            <span className="break-words">{title}</span>

            <span className="shrink-0 text-xs text-blue-400">↗</span>
          </a>
        );
      })}
    </div>
  );
};

// ==================================================
// GET SOLUTIONS BY LANGUAGE
// ==================================================

const getSolutions = (solutions = [], language) => {
  if (!Array.isArray(solutions)) {
    return [];
  }

  return solutions.filter((item) => {
    if (!item) {
      return false;
    }

    const title = String(item.title || "").toLowerCase();

    // C++
    if (language === "cpp") {
      return (
        title.includes("c++") ||
        title.includes("cpp") ||
        title.includes("c plus plus")
      );
    }

    // Java
    if (language === "java") {
      return title.includes("java");
    }

    // Python
    if (language === "python") {
      return title.includes("python");
    }

    return false;
  });
};

// ==================================================
// CLEAN URL
// ==================================================

const cleanUrl = (url) => {
  // ------------------------------------------
  // NULL / UNDEFINED
  // ------------------------------------------

  if (url === null || url === undefined) {
    return "";
  }

  // ------------------------------------------
  // URL MUST BE STRING
  // ------------------------------------------

  if (typeof url !== "string") {
    return "";
  }

  const value = url.trim();

  if (!value) {
    return "";
  }

  // ------------------------------------------
  // MARKDOWN URL
  //
  // [https://example.com](https://example.com)
  // ------------------------------------------

  const markdownMatch = value.match(/\((https?:\/\/[^)]+)\)/);

  if (markdownMatch) {
    return markdownMatch[1];
  }

  // ------------------------------------------
  // REMOVE [ ] IF ONLY URL IS WRAPPED
  //
  // [https://example.com]
  // ------------------------------------------

  if (value.startsWith("[") && value.endsWith("]")) {
    const cleanValue = value.substring(1, value.length - 1);

    if (cleanValue.startsWith("http://") || cleanValue.startsWith("https://")) {
      return cleanValue;
    }
  }

  // ------------------------------------------
  // NORMAL URL
  // ------------------------------------------

  return value;
};

// ==================================================
// STAT COMPONENT
// ==================================================

const Stat = ({ value, label }) => {
  return (
    <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
      <div className="text-xl font-bold text-white">{value}</div>

      <div className="text-xs text-indigo-100">{label}</div>
    </div>
  );
};

export default CourseTable;
