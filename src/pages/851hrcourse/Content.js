import { useEffect, useMemo, useState } from "react";

const CourseTable = () => {
  const [course, setCourse] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/course.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unable to load course.json");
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

  // Search topics
  const filteredRows = useMemo(() => {
    if (!course) return [];

    if (!search.trim()) {
      return course.rows;
    }

    const keyword = search.toLowerCase();

    return course.rows.filter((row) =>
      row.topic.toLowerCase().includes(keyword),
    );
  }, [course, search]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading course...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-6 rounded-lg bg-red-50 p-5 text-red-600">{error}</div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Course Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            {course.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {course.rows.length} topics available
          </p>
        </div>

        {/* Search */}
        <div className="mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic..."
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:max-w-md"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white">
          <table className="w-full min-w-[1000px] border-collapse">
            {/* HEADER */}
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Major Topic
                </th>

                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Session Link
                </th>

                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Question Links
                </th>

                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Sol
                  <br />
                  (C++)
                </th>

                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Sol
                  <br />
                  (Java)
                </th>

                <th className="border border-gray-300 px-4 py-3 text-left text-sm font-bold text-gray-900">
                  Sol
                  <br />
                  (Python)
                </th>
              </tr>
            </thead>

            {/* BODY */}
            <tbody>
              {filteredRows.map((row, index) => (
                <TopicRow key={index} row={row} />
              ))}
            </tbody>
          </table>

          {filteredRows.length === 0 && (
            <div className="p-10 text-center text-gray-500">
              No topics found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ======================================================
// TOPIC ROW
// ======================================================

const TopicRow = ({ row }) => {
  const topicParts = row.topic
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <tr className="hover:bg-gray-50">
      {/* MAJOR TOPIC */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <div className="space-y-1">
          {topicParts.map((part, index) => (
            <div
              key={index}
              className={
                index === 0
                  ? "font-bold text-gray-900"
                  : "text-sm font-medium text-gray-600"
              }
            >
              {part}
            </div>
          ))}
        </div>
      </td>

      {/* SESSION */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={row.session} emptyText="-" />
      </td>

      {/* QUESTIONS */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={row.questions} emptyText="-" />
      </td>

      {/* C++ SOLUTIONS */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(row.solutions, "cpp")} emptyText="-" />
      </td>

      {/* JAVA SOLUTIONS */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(row.solutions, "java")} emptyText="-" />
      </td>

      {/* PYTHON SOLUTIONS */}
      <td className="border border-gray-300 px-4 py-4 align-top">
        <LinkList items={getSolutions(row.solutions, "python")} emptyText="-" />
      </td>
    </tr>
  );
};

// ======================================================
// LINK LIST
// ======================================================

const LinkList = ({ items = [], emptyText }) => {
  if (!items.length) {
    return <span className="text-gray-400">{emptyText}</span>;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, index) => (
        <a
          key={index}
          href={cleanUrl(item.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
        >
          {item.title}
        </a>
      ))}
    </div>
  );
};

// ======================================================
// SOLUTION FILTER
// ======================================================

const getSolutions = (solutions = [], language) => {
  return solutions.filter((item) => {
    const title = item.title.toLowerCase();

    if (language === "cpp") {
      return title.includes("c++") || title.includes("cpp");
    }

    if (language === "java") {
      return title.includes("java");
    }

    if (language === "python") {
      return title.includes("python");
    }

    return false;
  });
};

// ======================================================
// CLEAN URL
// ======================================================

const cleanUrl = (url = "") => {
  // Handles accidental markdown URLs:
  // [https://example.com](https://example.com)

  const match = url.match(/\((https?:\/\/[^)]+)\)/);

  if (match) {
    return match[1];
  }

  return url;
};

export default CourseTable;
