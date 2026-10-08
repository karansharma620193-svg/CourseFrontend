import { useEffect, useMemo, useState, useCallback } from "react";

import course from "../851hrcourse/course.json";

// =============================================================
// CONSTANTS
// =============================================================

const STORAGE_KEY = "course-progress-v1";

const LANGS = [
  {
    key: "cpp",
    label: "C++",
    chip: "bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-100",
    dot: "bg-sky-500",
  },
  {
    key: "java",
    label: "Java",
    chip: "bg-orange-50 text-orange-700 ring-orange-200 hover:bg-orange-100",
    dot: "bg-orange-500",
  },
  {
    key: "python",
    label: "Python",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100",
    dot: "bg-emerald-500",
  },
];

// =============================================================
// HELPERS
// =============================================================

const asArray = (value) => (Array.isArray(value) ? value : []);

// Clean Google Doc / Markdown URLs
const cleanUrl = (url) => {
  if (typeof url !== "string") {
    return "";
  }

  const value = url.trim();

  if (!value) {
    return "";
  }

  // Example:
  // [https://example.com](https://example.com)

  const markdownMatch = value.match(/\((https?:\/\/[^)]+)\)/);

  if (markdownMatch) {
    return markdownMatch[1];
  }

  // Example:
  // [https://example.com]

  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1);

    if (/^https?:\/\//.test(inner)) {
      return inner;
    }
  }

  return value;
};

// Clean topic title
const cleanTopic = (topic) =>
  topic ? String(topic).replace(/\s+/g, " ").trim() : "Untitled Topic";

// Detect topic separator rows
const isTopicHeader = (row) =>
  !!row?.topic &&
  asArray(row?.session).length === 0 &&
  asArray(row?.questions).length === 0 &&
  asArray(row?.solutions).length === 0;

// Get language-specific solutions
const getSolutions = (solutions, language) => {
  return asArray(solutions).filter((item) => {
    if (!item) {
      return false;
    }

    const title = String(item?.title || "").toLowerCase();

    if (language === "cpp") {
      return (
        title.includes("c++") ||
        title.includes("cpp") ||
        title.includes("c plus plus")
      );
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

// Build major-topic sections
const buildSections = (rows) => {
  const sections = [];

  let current = null;

  rows.forEach((row, index) => {
    if (isTopicHeader(row)) {
      if (current) {
        sections.push(current);
      }

      current = {
        id: `s-${sections.length}`,
        title: cleanTopic(row.topic),
        rows: [],
      };
    } else {
      if (!current) {
        current = {
          id: `s-${sections.length}`,
          title: "Course Content",
          rows: [],
        };
      }

      current.rows.push({
        row,
        id: `r-${index}`,
      });
    }
  });

  if (current) {
    sections.push(current);
  }

  return sections;
};

// Search
const rowMatches = (row, keyword) => {
  const haystack = [
    row?.topic,

    ...asArray(row?.session).map((item) => item?.title),

    ...asArray(row?.questions).map((item) => item?.title),

    ...asArray(row?.solutions).map((item) => item?.title),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(keyword);
};

// Load progress
const loadProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
};

// =============================================================
// ICON
// =============================================================

const Icon = ({ d, className = "h-4 w-4", fill = "none" }) => (
  <svg
    className={className}
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

// =============================================================
// ICONS
// =============================================================

const ICONS = {
  search: "m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",

  chevron: "m6 9 6 6 6-6",

  external: "M7 17 17 7M8 7h9v9",

  play: "M8 5v14l11-7z",

  check: "M5 13l4 4L19 7",

  up: "m18 15-6-6-6 6",

  close: "M6 6l12 12M18 6 6 18",
};

// =============================================================
// MAIN COMPONENT
// =============================================================

const CourseTable = () => {
  const [search, setSearch] = useState("");

  const [lang, setLang] = useState("all");

  const [collapsed, setCollapsed] = useState({});

  const [done, setDone] = useState(loadProgress);

  const [showTop, setShowTop] = useState(false);

  // Currently opened video/document
  const [viewer, setViewer] = useState(null);

  // ===========================================================
  // SAVE PROGRESS
  // ===========================================================

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      // Ignore localStorage errors
    }
  }, [done]);

  // ===========================================================
  // BACK TO TOP
  // ===========================================================

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // ===========================================================
  // TOGGLE COMPLETED
  // ===========================================================

  const toggleDone = useCallback((id) => {
    setDone((previous) => {
      const next = {
        ...previous,
      };

      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }

      return next;
    });
  }, []);

  // ===========================================================
  // TOGGLE SECTION
  // ===========================================================

  const toggleSection = (id) => {
    setCollapsed((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  // ===========================================================
  // BUILD SECTIONS
  // ===========================================================

  const sections = useMemo(() => buildSections(asArray(course?.rows)), []);

  // ===========================================================
  // SEARCH
  // ===========================================================

  const keyword = search.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!keyword) {
      return sections;
    }

    return sections
      .map((section) => {
        const titleHit = section.title.toLowerCase().includes(keyword);

        const rows = titleHit
          ? section.rows
          : section.rows.filter(({ row }) => rowMatches(row, keyword));

        return {
          ...section,
          rows,
        };
      })
      .filter(
        (section) =>
          section.rows.length > 0 ||
          section.title.toLowerCase().includes(keyword),
      );
  }, [sections, keyword]);

  // ===========================================================
  // TOTALS
  // ===========================================================

  const totals = useMemo(() => {
    let lessons = 0;
    let questions = 0;

    sections.forEach((section) => {
      section.rows.forEach(({ row }) => {
        lessons += 1;

        questions += asArray(row?.questions).length;
      });
    });

    return {
      topics: sections.length,
      lessons,
      questions,
    };
  }, [sections]);

  // ===========================================================
  // COMPLETED
  // ===========================================================

  const doneCount = useMemo(() => {
    let count = 0;

    sections.forEach((section) => {
      section.rows.forEach(({ id }) => {
        if (done[id]) {
          count += 1;
        }
      });
    });

    return count;
  }, [sections, done]);

  const progress = totals.lessons
    ? Math.round((doneCount / totals.lessons) * 100)
    : 0;

  const visibleRows = filteredSections.reduce(
    (total, section) => total + section.rows.length,
    0,
  );

  const allCollapsed =
    filteredSections.length > 0 &&
    filteredSections.every((section) => collapsed[section.id]);

  // ===========================================================
  // COLLAPSE ALL
  // ===========================================================

  const toggleAll = () => {
    const next = {};

    if (!allCollapsed) {
      filteredSections.forEach((section) => {
        next[section.id] = true;
      });
    }

    setCollapsed(next);
  };

  // ===========================================================
  // CLOSE VIEWER (stable callback for ESC handler)
  // ===========================================================

  const closeViewer = useCallback(() => setViewer(null), []);

  // ===========================================================
  // LANGUAGES
  // ===========================================================

  const visibleLangs =
    lang === "all" ? LANGS : LANGS.filter((language) => language.key === lang);

  // ===========================================================
  // UI
  // ===========================================================

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* =====================================================
          HERO
      ===================================================== */}

      <header className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.55),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(217,70,239,0.40),transparent_55%)]" />

        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative mx-auto max-w-[1500px] px-4 pb-24 pt-12 md:px-8 md:pt-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-100 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Premium DSA Course
          </span>

          <h1 className="mt-5 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
            {course?.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-indigo-100/90 md:text-base">
            DSA + Online Assessment + Competitive Programming
          </p>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 md:max-w-3xl">
            <Stat value={totals.topics} label="Major Topics" />

            <Stat value={totals.lessons} label="Lessons" />

            <Stat value={totals.questions} label="Questions" />

            <Stat value="800+" label="Hours" />
          </div>

          {/* Progress */}

          <div className="mt-8 max-w-xl">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-100">
              <span>Your progress</span>

              <span>
                {doneCount}/{totals.lessons} · {progress}%
              </span>
            </div>

            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================
          TOOLBAR
      ===================================================== */}

      <div className="sticky top-0 z-30 -mt-10 px-3 md:px-8">
        <div className="mx-auto max-w-[1500px] rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-lg backdrop-blur-md">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}

            <div className="relative w-full lg:max-w-md">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon d={ICONS.search} className="h-5 w-5" />
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search topics, sessions, questions..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <Icon d={ICONS.close} className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filters */}

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {[
                  {
                    key: "all",
                    label: "All",
                  },
                  ...LANGS,
                ].map((language) => (
                  <button
                    key={language.key}
                    onClick={() => setLang(language.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      lang === language.key
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {language.label}
                  </button>
                ))}
              </div>

              <button
                onClick={toggleAll}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                {allCollapsed ? "Expand all" : "Collapse all"}
              </button>

              <div className="text-sm text-slate-500">
                <span className="font-bold text-slate-800">{visibleRows}</span>{" "}
                lessons ·{" "}
                <span className="font-bold text-slate-800">
                  {filteredSections.length}
                </span>{" "}
                topics
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          BODY
      ===================================================== */}

      <div className="mx-auto mt-6 flex max-w-[1500px] gap-6 px-3 pb-20 md:px-8">
        {/* Sidebar */}

        <aside className="hidden w-64 shrink-0 xl:block">
          <nav className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Topics
            </p>

            <ul className="space-y-0.5">
              {filteredSections.map((section, index) => {
                const total = section.rows.length;

                const completed = section.rows.filter(
                  ({ id }) => done[id],
                ).length;

                const full = total > 0 && completed === total;

                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          full
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-700"
                        }`}
                      >
                        {full ? (
                          <Icon d={ICONS.check} className="h-3 w-3" />
                        ) : (
                          index + 1
                        )}
                      </span>

                      <span className="line-clamp-2 leading-snug">
                        {section.title}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main */}

        <main className="min-w-0 flex-1 space-y-6">
          {filteredSections.map((section, index) => (
            <TopicSection
              key={section.id}
              section={section}
              number={index + 1}
              isCollapsed={!!collapsed[section.id] && !keyword}
              onToggle={() => toggleSection(section.id)}
              visibleLangs={visibleLangs}
              done={done}
              onToggleDone={toggleDone}
              onOpenViewer={setViewer}
            />
          ))}

          {filteredSections.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Icon d={ICONS.search} className="h-6 w-6" />
              </div>

              <h3 className="mt-4 text-lg font-bold">No topics found</h3>

              <p className="mt-1 text-sm text-slate-500">
                Nothing matches "{search}". Try a different keyword.
              </p>

              <button
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Clear search
              </button>
            </div>
          )}
        </main>
      </div>

      {/* =====================================================
          BACK TO TOP
      ===================================================== */}

      {showTop && (
        <button
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
          className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700"
          aria-label="Back to top"
        >
          <Icon d={ICONS.up} className="h-5 w-5" />
        </button>
      )}

      {/* =====================================================
          VIDEO / DOCUMENT VIEWER
      ===================================================== */}

      {viewer && <ResourceViewer resource={viewer} onClose={closeViewer} />}
    </div>
  );
};

// =============================================================
// TOPIC SECTION
// =============================================================

const TopicSection = ({
  section,
  number,
  isCollapsed,
  onToggle,
  visibleLangs,
  done,
  onToggleDone,
  onOpenViewer,
}) => {
  const total = section.rows.length;

  const completed = section.rows.filter(({ id }) => done[id]).length;

  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section
      id={section.id}
      className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* =====================================================
          TOPIC HEADER
      ===================================================== */}

      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 bg-gradient-to-r from-indigo-50 via-white to-white px-5 py-4 text-left transition hover:from-indigo-100/70 md:px-6"
        aria-expanded={!isCollapsed}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-base font-extrabold text-white shadow-md shadow-indigo-600/25">
          {number}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-500">
            Major Topic
          </p>

          <h2 className="truncate text-lg font-extrabold text-slate-900 md:text-xl">
            {section.title}
          </h2>
        </div>

        {total > 0 && (
          <div className="hidden w-40 sm:block">
            <div className="flex justify-between text-[11px] font-semibold text-slate-500">
              <span>
                {completed}/{total}
              </span>

              <span>{pct}%</span>
            </div>

            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  pct === 100 ? "bg-emerald-500" : "bg-indigo-500"
                }`}
                style={{
                  width: `${pct}%`,
                }}
              />
            </div>
          </div>
        )}

        <span
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isCollapsed ? "-rotate-90" : ""
          }`}
        >
          <Icon d={ICONS.chevron} className="h-5 w-5" />
        </span>
      </button>

      {/* =====================================================
          BODY
      ===================================================== */}

      {!isCollapsed && (
        <div className="border-t border-slate-200">
          {total === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              No content available for this topic.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="w-12 border-b border-slate-200 py-3 pl-5 pr-2" />

                    <th className="w-[25%] border-b border-slate-200 px-4 py-3">
                      Major Topic
                    </th>

                    <th className="w-[20%] border-b border-slate-200 px-4 py-3">
                      Session
                      <br />
                      Link
                    </th>

                    <th className="w-[25%] border-b border-slate-200 px-4 py-3">
                      Question
                      <br />
                      Links
                    </th>

                    <th className="border-b border-slate-200 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-4">
                        {visibleLangs.map((language) => (
                          <span
                            key={language.key}
                            className="flex items-center gap-1.5"
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${language.dot}`}
                            />

                            {language.label}
                          </span>
                        ))}

                        <span className="normal-case tracking-normal text-slate-400">
                          solutions
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {section.rows.map(({ row, id }) => (
                    <CourseRow
                      key={id}
                      row={row}
                      checked={!!done[id]}
                      onToggle={() => onToggleDone(id)}
                      visibleLangs={visibleLangs}
                      onOpenViewer={onOpenViewer}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

// =============================================================
// COURSE ROW
// =============================================================

const CourseRow = ({ row, checked, onToggle, visibleLangs, onOpenViewer }) => {
  const topicParts = String(row?.topic || "")
    .split("\n")
    .map((text) => text.trim())
    .filter(Boolean);

  const session = asArray(row?.session);

  const questions = asArray(row?.questions);

  const solutions = asArray(row?.solutions);

  return (
    <tr
      className={`group align-top transition ${
        checked ? "bg-emerald-50/40" : "hover:bg-indigo-50/40"
      }`}
    >
      {/* =====================================================
          CHECKBOX
      ===================================================== */}

      <td className="py-4 pl-5 pr-2">
        <button
          onClick={onToggle}
          aria-label={checked ? "Mark as not done" : "Mark as done"}
          className={`flex h-5 w-5 items-center justify-center rounded-md border-2 transition ${
            checked
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-slate-300 bg-white text-transparent hover:border-indigo-400"
          }`}
        >
          <Icon d={ICONS.check} className="h-3.5 w-3.5" />
        </button>
      </td>

      {/* =====================================================
          TOPIC
      ===================================================== */}

      <td className="px-4 py-4">
        <div className="space-y-1">
          {topicParts.map((part, index) => (
            <div
              key={index}
              className={
                index === 0
                  ? `font-bold leading-snug ${
                      checked ? "text-slate-400 line-through" : "text-slate-900"
                    }`
                  : "text-sm text-slate-500"
              }
            >
              {part}
            </div>
          ))}
        </div>
      </td>

      {/* =====================================================
          SESSION
      ===================================================== */}

      <td className="px-4 py-4">
        {session.length === 0 ? (
          <Dash />
        ) : (
          <div className="flex flex-col items-start gap-2">
            {session.map((item, index) => {
              const url = cleanUrl(item?.url);

              const title = (item?.title || "Watch").trim();

              if (!url) {
                return (
                  <span key={index} className="text-sm text-slate-500">
                    {title}
                  </span>
                );
              }

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() =>
                    onOpenViewer({
                      title,
                      url,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md"
                >
                  <Icon
                    d={ICONS.play}
                    className="h-3 w-3"
                    fill="currentColor"
                  />

                  {title}
                </button>
              );
            })}
          </div>
        )}
      </td>

      {/* =====================================================
          QUESTIONS
      ===================================================== */}

      <td className="px-4 py-4">
        {questions.length === 0 ? (
          <Dash />
        ) : (
          <ul className="space-y-2">
            {questions.map((item, index) => {
              const url = cleanUrl(item?.url);

              const title = (item?.title || "Open").trim();

              return (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm leading-5"
                >
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                  {url ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenViewer({
                          title,
                          url,
                        })
                      }
                      className="group/link inline-flex items-start gap-1 text-left font-medium text-slate-700 transition hover:text-indigo-700"
                    >
                      <span className="group-hover/link:underline">
                        {title}
                      </span>

                      <Icon
                        d={ICONS.external}
                        className="mt-0.5 h-3 w-3 shrink-0 opacity-40"
                      />
                    </button>
                  ) : (
                    <span className="text-slate-500">{title}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </td>

      {/* =====================================================
          SOLUTIONS
      ===================================================== */}

      <td className="px-4 py-4">
        <SolutionChips
          solutions={solutions}
          visibleLangs={visibleLangs}
          onOpenViewer={onOpenViewer}
        />
      </td>
    </tr>
  );
};

// =============================================================
// SOLUTION CHIPS
// =============================================================

const SolutionChips = ({ solutions, visibleLangs, onOpenViewer }) => {
  const groups = visibleLangs
    .map((language) => ({
      ...language,
      items: getSolutions(solutions, language.key),
    }))
    .filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return <Dash />;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {groups.map((group) =>
        group.items.map((item, index) => {
          const url = cleanUrl(item?.url);

          const label =
            group.items.length > 1
              ? `${group.label} ${index + 1}`
              : group.label;

          const className = `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition ${group.chip}`;

          if (!url) {
            return (
              <span key={`${group.key}-${index}`} className={className}>
                {label}
              </span>
            );
          }

          return (
            <button
              key={`${group.key}-${index}`}
              type="button"
              onClick={() =>
                onOpenViewer({
                  title: item?.title || label,
                  url,
                })
              }
              title={item?.title || label}
              className={`${className} cursor-pointer`}
            >
              {label}

              <Icon d={ICONS.external} className="h-3 w-3 opacity-60" />
            </button>
          );
        }),
      )}
    </div>
  );
};

// =============================================================
// RESOURCE VIEWER
// =============================================================

// const ResourceViewer = ({ resource, onClose }) => {
//   // ✅ Hooks must run unconditionally — put them FIRST.
//   useEffect(() => {
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose();
//       }
//     };

//     document.addEventListener("keydown", handleKeyDown);

//     // Prevent background scrolling
//     const previousOverflow = document.body.style.overflow;

//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);

//       document.body.style.overflow = previousOverflow;
//     };
//   }, [onClose]);

//   // ✅ Early return now happens AFTER the hook.
//   const url = cleanUrl(resource?.url);

//   if (!url) {
//     return null;
//   }

//   const viewerUrl = convertToViewerUrl(url);

//   const isVideo =
//     url.includes("drive.google.com/file/") ||
//     url.includes("youtube.com/") ||
//     url.includes("youtu.be/");

//   const isDocument = url.includes("docs.google.com/document/");

//   return (
//     <div className="fixed inset-0 z-[9999] flex flex-col bg-slate-950">
//       {/* =====================================================
//           VIEWER HEADER
//       ===================================================== */}

//       <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
//               {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
//             </span>
//           </div>

//           <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
//             {resource.title}
//           </h2>
//         </div>

//         <div className="ml-3 flex shrink-0 items-center gap-2">
//           {/* Open original only as fallback */}

//           <a
//             href={url}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="hidden rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:block"
//           >
//             Open externally ↗
//           </a>

//           {/* Close */}

//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
//             aria-label="Close viewer"
//           >
//             <Icon d={ICONS.close} className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           VIEWER BODY
//       ===================================================== */}

//       <div className="min-h-0 flex-1 bg-slate-100">
//         <iframe
//           src={viewerUrl}
//           title={resource.title}
//           className="h-full w-full border-0"
//           allow="autoplay; fullscreen; encrypted-media"
//           allowFullScreen
//         />
//       </div>
//     </div>
//   );
// };
// =============================================================
// RESOURCE VIEWER
// =============================================================

// const ResourceViewer = ({ resource, onClose }) => {
//   // ✅ Hooks must run unconditionally — put them FIRST.
//   useEffect(() => {
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose();
//       }
//     };

//     document.addEventListener("keydown", handleKeyDown);

//     // Prevent background scrolling
//     const previousOverflow = document.body.style.overflow;

//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);

//       document.body.style.overflow = previousOverflow;
//     };
//   }, [onClose]);

//   // ✅ Early return now happens AFTER the hook.
//   const url = cleanUrl(resource?.url);

//   if (!url) {
//     return null;
//   }

//   const viewerUrl = convertToViewerUrl(url);

//   const isVideo =
//     url.includes("drive.google.com/file/") ||
//     url.includes("youtube.com/") ||
//     url.includes("youtu.be/");

//   const isDocument = url.includes("docs.google.com/document/");

//   return (
//     <div className="fixed inset-0 z-[9999] flex flex-col bg-slate-950">
//       {/* =====================================================
//           VIEWER HEADER
//       ===================================================== */}

//       <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
//               {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
//             </span>
//           </div>

//           <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
//             {resource.title}
//           </h2>
//         </div>

//         <div className="ml-3 flex shrink-0 items-center gap-2">
//           {/* Close */}

//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
//             aria-label="Close viewer"
//           >
//             <Icon d={ICONS.close} className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           VIEWER BODY
//       ===================================================== */}

//       <div className="min-h-0 flex-1 bg-slate-100">
//         <iframe
//           src={viewerUrl}
//           title={resource.title}
//           className="h-full w-full border-0"
//           allow="autoplay; fullscreen; encrypted-media"
//           allowFullScreen
//         />
//       </div>
//     </div>
//   );
// };
// =============================================================
// RESOURCE VIEWER
// =============================================================

// const ResourceViewer = ({ resource, onClose }) => {
//   // ✅ Hooks must run unconditionally — put them FIRST.
//   useEffect(() => {
//     // ESC to close
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose();
//       }
//     };

//     // Block copy / cut / paste / drag on the shell
//     const blockEvent = (event) => {
//       event.preventDefault();
//       event.stopPropagation();
//       return false;
//     };

//     document.addEventListener("keydown", handleKeyDown);
//     document.addEventListener("copy", blockEvent);
//     document.addEventListener("cut", blockEvent);
//     document.addEventListener("paste", blockEvent);
//     document.addEventListener("contextmenu", blockEvent);
//     document.addEventListener("dragstart", blockEvent);

//     // Prevent background scrolling
//     const previousOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//       document.removeEventListener("copy", blockEvent);
//       document.removeEventListener("cut", blockEvent);
//       document.removeEventListener("paste", blockEvent);
//       document.removeEventListener("contextmenu", blockEvent);
//       document.removeEventListener("dragstart", blockEvent);

//       document.body.style.overflow = previousOverflow;
//     };
//   }, [onClose]);

//   // ✅ Early return now happens AFTER the hook.
//   const url = cleanUrl(resource?.url);

//   if (!url) {
//     return null;
//   }

//   const viewerUrl = convertToViewerUrl(url);

//   const isVideo =
//     url.includes("drive.google.com/file/") ||
//     url.includes("youtube.com/") ||
//     url.includes("youtu.be/");

//   const isDocument = url.includes("docs.google.com/document/");

//   return (
//     <div
//       className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 select-none"
//       onCopy={(e) => e.preventDefault()}
//       onCut={(e) => e.preventDefault()}
//       onPaste={(e) => e.preventDefault()}
//       onContextMenu={(e) => e.preventDefault()}
//       onDragStart={(e) => e.preventDefault()}
//     >
//       {/* =====================================================
//           VIEWER HEADER
//       ===================================================== */}

//       <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
//               {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
//             </span>
//           </div>

//           <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
//             {resource.title}
//           </h2>
//         </div>

//         <div className="ml-3 flex shrink-0 items-center gap-2">
//           {/* Close */}

//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
//             aria-label="Close viewer"
//           >
//             <Icon d={ICONS.close} className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           VIEWER BODY
//       ===================================================== */}

//       <div className="min-h-0 flex-1 bg-slate-100">
//         <iframe
//           src={viewerUrl}
//           title={resource.title}
//           className="h-full w-full border-0"
//           allow="autoplay; fullscreen; encrypted-media"
//           allowFullScreen
//           // sandbox intentionally omitted — Google Drive/Docs/YouTube embeds
//           // require scripts + same-origin to render. Adding a restrictive
//           // sandbox here will produce a blank iframe.
//         />
//       </div>
//     </div>
//   );
// };
// =============================================================
// RESOURCE VIEWER
// =============================================================

// const ResourceViewer = ({ resource, onClose }) => {
//   // ✅ Hooks must run unconditionally — put them FIRST.
//   useEffect(() => {
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose();
//       }
//     };

//     const blockEvent = (event) => {
//       event.preventDefault();
//       event.stopPropagation();
//       return false;
//     };

//     document.addEventListener("keydown", handleKeyDown);
//     document.addEventListener("copy", blockEvent);
//     document.addEventListener("cut", blockEvent);
//     document.addEventListener("paste", blockEvent);
//     document.addEventListener("contextmenu", blockEvent);
//     document.addEventListener("dragstart", blockEvent);

//     const previousOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//       document.removeEventListener("copy", blockEvent);
//       document.removeEventListener("cut", blockEvent);
//       document.removeEventListener("paste", blockEvent);
//       document.removeEventListener("contextmenu", blockEvent);
//       document.removeEventListener("dragstart", blockEvent);
//       document.body.style.overflow = previousOverflow;
//     };
//   }, [onClose]);

//   const url = cleanUrl(resource?.url);

//   if (!url) {
//     return null;
//   }

//   const viewerUrl = convertToViewerUrl(url);

//   const isVideo =
//     url.includes("drive.google.com/file/") ||
//     url.includes("youtube.com/") ||
//     url.includes("youtu.be/");

//   const isDocument = url.includes("docs.google.com/document/");

//   return (
//     <div
//       className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 select-none"
//       onCopy={(e) => e.preventDefault()}
//       onCut={(e) => e.preventDefault()}
//       onPaste={(e) => e.preventDefault()}
//       onContextMenu={(e) => e.preventDefault()}
//       onDragStart={(e) => e.preventDefault()}
//     >
//       {/* =====================================================
//           VIEWER HEADER
//       ===================================================== */}

//       <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
//               {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
//             </span>
//           </div>

//           <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
//             {resource.title}
//           </h2>
//         </div>

//         <div className="ml-3 flex shrink-0 items-center gap-2">
//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
//             aria-label="Close viewer"
//           >
//             <Icon d={ICONS.close} className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           VIEWER BODY
//       ===================================================== */}

//       <div className="min-h-0 flex-1 bg-slate-100">
//         <iframe
//           src={viewerUrl}
//           title={resource.title}
//           className="h-full w-full border-0"
//           /* ✅ Fullscreen removed: no `allowFullScreen`, no "fullscreen" in allow */
//           /* ✅ Popups & top-navigation removed: sandbox has no allow-popups,
//                 allow-top-navigation, or allow-popups-to-escape-sandbox,
//                 so links inside the iframe cannot open new tabs or replace
//                 the current page. */
//           allow="autoplay; encrypted-media"
//           sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
//           referrerPolicy="no-referrer"
//           loading="lazy"
//         />
//       </div>
//     </div>
//   );
// };
// =============================================================
// RESOURCE VIEWER
// =============================================================

// const ResourceViewer = ({ resource, onClose }) => {
//   // ✅ Hooks must run unconditionally — put them FIRST.
//   useEffect(() => {
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose();
//       }
//     };

//     const blockEvent = (event) => {
//       event.preventDefault();
//       event.stopPropagation();
//       return false;
//     };

//     // Block keyboard copy/save shortcuts globally while viewer is open
//     const blockKeys = (event) => {
//       const ctrl = event.ctrlKey || event.metaKey;
//       const key = event.key?.toLowerCase();
//       if (ctrl && ["c", "x", "v", "a", "s", "p", "u"].includes(key)) {
//         event.preventDefault();
//         event.stopPropagation();
//         return false;
//       }
//     };

//     document.addEventListener("keydown", handleKeyDown);
//     document.addEventListener("copy", blockEvent);
//     document.addEventListener("cut", blockEvent);
//     document.addEventListener("paste", blockEvent);
//     document.addEventListener("contextmenu", blockEvent);
//     document.addEventListener("dragstart", blockEvent);
//     document.addEventListener("keydown", blockKeys, true);

//     const previousOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//       document.removeEventListener("copy", blockEvent);
//       document.removeEventListener("cut", blockEvent);
//       document.removeEventListener("paste", blockEvent);
//       document.removeEventListener("contextmenu", blockEvent);
//       document.removeEventListener("dragstart", blockEvent);
//       document.removeEventListener("keydown", blockKeys, true);
//       document.body.style.overflow = previousOverflow;
//     };
//   }, [onClose]);

//   const url = cleanUrl(resource?.url);

//   if (!url) {
//     return null;
//   }

//   const viewerUrl = convertToViewerUrl(url);

//   const isVideo =
//     url.includes("drive.google.com/file/") ||
//     url.includes("youtube.com/") ||
//     url.includes("youtu.be/");

//   const isDocument = url.includes("docs.google.com/document/");

//   return (
//     <div
//       className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 select-none"
//       onCopy={(e) => e.preventDefault()}
//       onCut={(e) => e.preventDefault()}
//       onPaste={(e) => e.preventDefault()}
//       onContextMenu={(e) => e.preventDefault()}
//       onDragStart={(e) => e.preventDefault()}
//     >
//       {/* =====================================================
//           VIEWER HEADER
//       ===================================================== */}

//       <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
//               {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
//             </span>

//             {isDocument && (
//               <span className="rounded-md bg-amber-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
//                 View Only
//               </span>
//             )}
//           </div>

//           <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
//             {resource.title}
//           </h2>
//         </div>

//         <div className="ml-3 flex shrink-0 items-center gap-2">
//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
//             aria-label="Close viewer"
//           >
//             <Icon d={ICONS.close} className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           VIEWER BODY
//       ===================================================== */}

//       <div className="relative min-h-0 flex-1 bg-slate-100">
//         {/* The actual iframe — always rendered */}
//         <iframe
//           src={viewerUrl}
//           title={resource.title}
//           className="absolute inset-0 h-full w-full border-0"
//           style={
//             isDocument
//               ? { pointerEvents: "none" } // ← documents: kill all interaction
//               : undefined
//           }
//           allow="autoplay; encrypted-media"
//           sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
//           referrerPolicy="no-referrer"
//           loading="lazy"
//         />

//         {/* ✅ Transparent overlay — ONLY for documents.
//             Swallows every mouse event before it reaches the iframe,
//             so no text selection, no right-click, no drag-to-copy.
//             Videos skip this so play/pause controls still work. */}
//         {isDocument && (
//           <div
//             className="absolute inset-0 z-10"
//             style={{
//               background: "transparent",
//               cursor: "default",
//               userSelect: "none",
//             }}
//             onContextMenu={(e) => e.preventDefault()}
//             onCopy={(e) => e.preventDefault()}
//             onCut={(e) => e.preventDefault()}
//             onPaste={(e) => e.preventDefault()}
//             onDragStart={(e) => e.preventDefault()}
//             onMouseDown={(e) => e.preventDefault()}
//           />
//         )}
//       </div>

//       {/* =====================================================
//           FOOTER NOTE (documents only)
//       ===================================================== */}

//       {isDocument && (
//         <div className="shrink-0 border-t border-white/10 bg-slate-900 px-4 py-2 text-center text-[11px] text-slate-400">
//           Protected content · Copy and selection are disabled
//         </div>
//       )}
//     </div>
//   );
// };
// =============================================================
// RESOURCE VIEWER
// =============================================================

const ResourceViewer = ({ resource, onClose }) => {
  // ✅ Hooks must run unconditionally — put them FIRST.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const blockEvent = (event) => {
      event.preventDefault();
      event.stopPropagation();
      return false;
    };

    const blockKeys = (event) => {
      const ctrl = event.ctrlKey || event.metaKey;
      const key = event.key?.toLowerCase();
      if (ctrl && ["c", "x", "v", "a", "s", "p", "u"].includes(key)) {
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("copy", blockEvent);
    document.addEventListener("cut", blockEvent);
    document.addEventListener("paste", blockEvent);
    document.addEventListener("contextmenu", blockEvent);
    document.addEventListener("dragstart", blockEvent);
    document.addEventListener("keydown", blockKeys, true);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("copy", blockEvent);
      document.removeEventListener("cut", blockEvent);
      document.removeEventListener("paste", blockEvent);
      document.removeEventListener("contextmenu", blockEvent);
      document.removeEventListener("dragstart", blockEvent);
      document.removeEventListener("keydown", blockKeys, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const url = cleanUrl(resource?.url);

  if (!url) {
    return null;
  }

  const viewerUrl = convertToViewerUrl(url);

  const isVideo =
    url.includes("drive.google.com/file/") ||
    url.includes("youtube.com/") ||
    url.includes("youtu.be/");

  const isDocument = url.includes("docs.google.com/document/");

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 select-none"
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      onPaste={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* =====================================================
          VIEWER HEADER
      ===================================================== */}

      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              {isVideo ? "Video" : isDocument ? "Document" : "Resource"}
            </span>

            {isDocument && (
              <span className="rounded-md bg-amber-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                View Only
              </span>
            )}
          </div>

          <h2 className="mt-1 truncate pr-4 text-sm font-semibold text-white md:text-base">
            {resource.title}
          </h2>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
            aria-label="Close viewer"
          >
            <Icon d={ICONS.close} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* =====================================================
          VIEWER BODY
      ===================================================== */}

      {isDocument ? (
        /* ---------- DOCUMENT MODE ----------
           The outer container is scrollable. The iframe is made
           extra tall (2600px) so the whole doc is loaded and the
           user scrolls the outer container to reveal it.
           The overlay still blocks selection & right-click. */
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-slate-100">
          <div className="relative w-full" style={{ height: "2600px" }}>
            <iframe
              src={viewerUrl}
              title={resource.title}
              className="absolute inset-0 h-full w-full border-0"
              style={{ pointerEvents: "none" }}
              allow="autoplay; encrypted-media"
              sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
              referrerPolicy="no-referrer"
              loading="lazy"
            />

            {/* Transparent overlay — blocks selection, right-click,
                drag, but NOT wheel scroll (wheel bubbles up to the
                scrollable parent). */}
            <div
              className="absolute inset-0 z-10"
              style={{
                background: "transparent",
                cursor: "default",
                userSelect: "none",
                touchAction: "auto",
              }}
              onContextMenu={(e) => e.preventDefault()}
              onCopy={(e) => e.preventDefault()}
              onCut={(e) => e.preventDefault()}
              onPaste={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
            />
          </div>
        </div>
      ) : (
        /* ---------- VIDEO MODE ----------
           Videos fill the space and keep normal interaction
           (play/pause/seek controls need mouse events). */
        <div className="relative min-h-0 flex-1 bg-slate-100">
          <iframe
            src={viewerUrl}
            title={resource.title}
            className="absolute inset-0 h-full w-full border-0"
            allow="autoplay; encrypted-media"
            sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        </div>
      )}

      {/* =====================================================
          FOOTER NOTE (documents only)
      ===================================================== */}

      {isDocument && (
        <div className="shrink-0 border-t border-white/10 bg-slate-900 px-4 py-2 text-center text-[11px] text-slate-400">
          Protected content · Copy and selection disabled · Scroll to view more
        </div>
      )}
    </div>
  );
};
// =============================================================
// GOOGLE DRIVE / GOOGLE DOC VIEWER URL
// =============================================================

const convertToViewerUrl = (url) => {
  if (!url) {
    return "";
  }

  // ---------------------------------------------------------
  // Google Drive
  //
  // /file/d/FILE_ID/view
  //
  // becomes
  //
  // /file/d/FILE_ID/preview
  // ---------------------------------------------------------

  if (url.includes("drive.google.com/file/d/")) {
    const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);

    if (match?.[1]) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  }

  // ---------------------------------------------------------
  // Google Docs
  //
  // /document/d/FILE_ID/edit
  //
  // becomes
  //
  // /document/d/FILE_ID/preview
  // ---------------------------------------------------------

  if (url.includes("docs.google.com/document/d/")) {
    const match = url.match(/docs\.google\.com\/document\/d\/([^/]+)/);

    if (match?.[1]) {
      return `https://docs.google.com/document/d/${match[1]}/preview`;
    }
  }

  return url;
};

// =============================================================
// SMALL COMPONENTS
// =============================================================

const Dash = () => <span className="text-sm text-slate-300">—</span>;

const Stat = ({ value, label }) => (
  <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur-sm transition hover:bg-white/15">
    <div className="text-2xl font-extrabold text-white">{value}</div>

    <div className="mt-0.5 text-xs font-medium text-indigo-100/80">{label}</div>
  </div>
);

export default CourseTable;
