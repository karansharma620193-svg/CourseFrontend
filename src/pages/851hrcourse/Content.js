import { useEffect, useMemo, useState, useCallback } from "react";
import course from "../851hrcourse/course.json"; // adjust path if this file is not in src/components/

/* =============================================================
   CONSTANTS
============================================================= */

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

/* =============================================================
   HELPERS
============================================================= */

const asArray = (v) => (Array.isArray(v) ? v : []);

const cleanUrl = (url) => {
  if (typeof url !== "string") return "";
  const value = url.trim();
  if (!value) return "";

  // [text](https://example.com)
  const md = value.match(/\((https?:\/\/[^)]+)\)/);
  if (md) return md[1];

  // [https://example.com]
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1);
    if (/^https?:\/\//.test(inner)) return inner;
  }

  return value;
};

const cleanTopic = (topic) =>
  topic ? String(topic).replace(/\s+/g, " ").trim() : "Untitled Topic";

const isTopicHeader = (row) =>
  !!row?.topic &&
  asArray(row.session).length === 0 &&
  asArray(row.questions).length === 0 &&
  asArray(row.solutions).length === 0;

const getSolutions = (solutions, language) =>
  asArray(solutions).filter((item) => {
    if (!item) return false;
    const t = String(item.title || "").toLowerCase();
    if (language === "cpp")
      return (
        t.includes("c++") || t.includes("cpp") || t.includes("c plus plus")
      );
    if (language === "java") return t.includes("java");
    if (language === "python") return t.includes("python");
    return false;
  });

const buildSections = (rows) => {
  const sections = [];
  let current = null;

  rows.forEach((row, i) => {
    if (isTopicHeader(row)) {
      if (current) sections.push(current);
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
      current.rows.push({ row, id: `r-${i}` });
    }
  });

  if (current) sections.push(current);
  return sections;
};

const rowMatches = (row, keyword) => {
  const haystack = [
    row?.topic,
    ...asArray(row?.session).map((x) => x?.title),
    ...asArray(row?.questions).map((x) => x?.title),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(keyword);
};

const loadProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
};

/* =============================================================
   ICONS
============================================================= */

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

const ICONS = {
  search: "m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  chevron: "m6 9 6 6 6-6",
  external: "M7 17 17 7M8 7h9v9",
  play: "M8 5v14l11-7z",
  check: "M5 13l4 4L19 7",
  up: "m18 15-6-6-6 6",
  close: "M6 6l12 12M18 6 6 18",
};

/* =============================================================
   MAIN COMPONENT
============================================================= */

// const CourseTable = () => {
//   const [search, setSearch] = useState("");
//   const [lang, setLang] = useState("all");
//   const [collapsed, setCollapsed] = useState({});
//   const [done, setDone] = useState(loadProgress);
//   const [showTop, setShowTop] = useState(false);

//   /* ---------- persist progress ---------- */
//   useEffect(() => {
//     try {
//       localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
//     } catch {
//       /* ignore */
//     }
//   }, [done]);

//   /* ---------- back to top button ---------- */
//   useEffect(() => {
//     const onScroll = () => setShowTop(window.scrollY > 600);
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   const toggleDone = useCallback((id) => {
//     setDone((prev) => {
//       const next = { ...prev };
//       if (next[id]) delete next[id];
//       else next[id] = true;
//       return next;
//     });
//   }, []);

//   const toggleSection = (id) =>
//     setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

//   /* ---------- derived data ---------- */
//   const sections = useMemo(() => buildSections(asArray(course?.rows)), []);

//   const keyword = search.trim().toLowerCase();

//   const filteredSections = useMemo(() => {
//     if (!keyword) return sections;
//     return sections
//       .map((s) => {
//         const titleHit = s.title.toLowerCase().includes(keyword);
//         const rows = titleHit
//           ? s.rows
//           : s.rows.filter(({ row }) => rowMatches(row, keyword));
//         return { ...s, rows };
//       })
//       .filter(
//         (s) => s.rows.length > 0 || s.title.toLowerCase().includes(keyword),
//       );
//   }, [sections, keyword]);

//   const totals = useMemo(() => {
//     let lessons = 0;
//     let questions = 0;
//     sections.forEach((s) =>
//       s.rows.forEach(({ row }) => {
//         lessons += 1;
//         questions += asArray(row.questions).length;
//       }),
//     );
//     return { topics: sections.length, lessons, questions };
//   }, [sections]);

//   const doneCount = useMemo(() => {
//     let n = 0;
//     sections.forEach((s) =>
//       s.rows.forEach(({ id }) => {
//         if (done[id]) n += 1;
//       }),
//     );
//     return n;
//   }, [sections, done]);

//   const progress = totals.lessons
//     ? Math.round((doneCount / totals.lessons) * 100)
//     : 0;

//   const visibleRows = filteredSections.reduce((a, s) => a + s.rows.length, 0);
//   const allCollapsed =
//     filteredSections.length > 0 &&
//     filteredSections.every((s) => collapsed[s.id]);

//   const toggleAll = () => {
//     const next = {};
//     if (!allCollapsed) filteredSections.forEach((s) => (next[s.id] = true));
//     setCollapsed(next);
//   };

//   const visibleLangs =
//     lang === "all" ? LANGS : LANGS.filter((l) => l.key === lang);

//   /* ---------- loading ---------- */
//   if (loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-50">
//         <div className="text-center">
//           <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
//           <p className="mt-4 text-sm font-medium text-slate-500">
//             Loading course…
//           </p>
//         </div>
//       </div>
//     );
//   }

//   /* ---------- error ---------- */
//   if (error) {
//     return (
//       <div className="min-h-screen bg-slate-50 p-6">
//         <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
//           <div className="flex items-center gap-3">
//             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
//               <Icon d={ICONS.close} />
//             </div>
//             <h2 className="font-semibold text-red-700">
//               Unable to load course
//             </h2>
//           </div>
//           <p className="mt-3 text-sm text-red-600">{error}</p>
//           <p className="mt-4 text-sm text-slate-600">
//             Make sure the file exists at:
//           </p>
//           <code className="mt-2 block rounded-lg bg-slate-100 p-3 text-sm">
//             public/course.json
//           </code>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900">
//       {/* =====================================================
//           HERO
//       ===================================================== */}
//       <header className="relative overflow-hidden bg-slate-950">
//         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(99,102,241,0.55),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(217,70,239,0.40),_transparent_55%)]" />
//         <div
//           className="absolute inset-0 opacity-[0.07]"
//           style={{
//             backgroundImage:
//               "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
//             backgroundSize: "36px 36px",
//           }}
//         />

//         <div className="relative mx-auto max-w-[1500px] px-4 pb-24 pt-12 md:px-8 md:pt-16">
//           <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-100 backdrop-blur">
//             <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
//             Premium DSA Course
//           </span>

//           <h1 className="mt-5 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
//             {course?.title}
//           </h1>

//           <p className="mt-4 max-w-2xl text-sm leading-6 text-indigo-100/90 md:text-base">
//             DSA + Online Assessment + Competitive Programming
//           </p>

//           <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 md:max-w-3xl">
//             <Stat value={totals.topics} label="Major Topics" />
//             <Stat value={totals.lessons} label="Lessons" />
//             <Stat value={totals.questions} label="Questions" />
//             <Stat value="800+" label="Hours" />
//           </div>

//           {/* Progress */}
//           <div className="mt-8 max-w-xl">
//             <div className="flex items-center justify-between text-xs font-semibold text-indigo-100">
//               <span>Your progress</span>
//               <span>
//                 {doneCount}/{totals.lessons} · {progress}%
//               </span>
//             </div>
//             <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
//               <div
//                 className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
//                 style={{ width: `${progress}%` }}
//               />
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* =====================================================
//           TOOLBAR (sticky)
//       ===================================================== */}
//       <div className="sticky top-0 z-30 -mt-10 px-3 md:px-8">
//         <div className="mx-auto max-w-[1500px] rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-lg shadow-slate-900/5 backdrop-blur-md">
//           <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
//             {/* Search */}
//             <div className="relative w-full lg:max-w-md">
//               <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
//                 <Icon d={ICONS.search} className="h-5 w-5" />
//               </span>
//               <input
//                 type="text"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search topics, sessions, questions…"
//                 className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
//               />
//               {search && (
//                 <button
//                   onClick={() => setSearch("")}
//                   className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
//                   aria-label="Clear search"
//                 >
//                   <Icon d={ICONS.close} className="h-4 w-4" />
//                 </button>
//               )}
//             </div>

//             <div className="flex flex-wrap items-center gap-3">
//               {/* Language filter */}
//               <div className="inline-flex rounded-xl bg-slate-100 p-1">
//                 {[{ key: "all", label: "All" }, ...LANGS].map((l) => (
//                   <button
//                     key={l.key}
//                     onClick={() => setLang(l.key)}
//                     className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
//                       lang === l.key
//                         ? "bg-white text-indigo-700 shadow-sm"
//                         : "text-slate-500 hover:text-slate-800"
//                     }`}
//                   >
//                     {l.label}
//                   </button>
//                 ))}
//               </div>

//               <button
//                 onClick={toggleAll}
//                 className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
//               >
//                 {allCollapsed ? "Expand all" : "Collapse all"}
//               </button>

//               <div className="text-sm text-slate-500">
//                 <span className="font-bold text-slate-800">{visibleRows}</span>{" "}
//                 lessons ·{" "}
//                 <span className="font-bold text-slate-800">
//                   {filteredSections.length}
//                 </span>{" "}
//                 topics
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* =====================================================
//           BODY: TOC + SECTIONS
//       ===================================================== */}
//       <div className="mx-auto mt-6 flex max-w-[1500px] gap-6 px-3 pb-20 md:px-8">
//         {/* Sidebar TOC */}
//         <aside className="hidden w-64 shrink-0 xl:block">
//           <nav className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
//             <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
//               Topics
//             </p>
//             <ul className="space-y-0.5">
//               {filteredSections.map((s) => {
//                 const total = s.rows.length;
//                 const completed = s.rows.filter(({ id }) => done[id]).length;
//                 const full = total > 0 && completed === total;
//                 return (
//                   <li key={s.id}>
//                     <a
//                       href={`#${s.id}`}
//                       className="group flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
//                     >
//                       <span
//                         className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
//                           full
//                             ? "bg-emerald-500 text-white"
//                             : "bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-700"
//                         }`}
//                       >
//                         {full ? (
//                           <Icon d={ICONS.check} className="h-3 w-3" />
//                         ) : (
//                           sections.findIndex((x) => x.id === s.id) + 1
//                         )}
//                       </span>
//                       <span className="line-clamp-2 leading-snug">
//                         {s.title}
//                       </span>
//                     </a>
//                   </li>
//                 );
//               })}
//             </ul>
//           </nav>
//         </aside>

//         {/* Sections */}
//         <main className="min-w-0 flex-1 space-y-6">
//           {filteredSections.map((section) => (
//             <TopicSection
//               key={section.id}
//               section={section}
//               number={sections.findIndex((x) => x.id === section.id) + 1}
//               isCollapsed={!!collapsed[section.id] && !keyword}
//               onToggle={() => toggleSection(section.id)}
//               visibleLangs={visibleLangs}
//               done={done}
//               onToggleDone={toggleDone}
//             />
//           ))}

//           {filteredSections.length === 0 && (
//             <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
//               <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
//                 <Icon d={ICONS.search} className="h-6 w-6" />
//               </div>
//               <h3 className="mt-4 text-lg font-bold">No topics found</h3>
//               <p className="mt-1 text-sm text-slate-500">
//                 Nothing matches “{search}”. Try a different keyword.
//               </p>
//               <button
//                 onClick={() => setSearch("")}
//                 className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
//               >
//                 Clear search
//               </button>
//             </div>
//           )}
//         </main>
//       </div>

//       {/* Back to top */}
//       {showTop && (
//         <button
//           onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
//           className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700"
//           aria-label="Back to top"
//         >
//           <Icon d={ICONS.up} className="h-5 w-5" />
//         </button>
//       )}
//     </div>
//   );
// };
const CourseTable = () => {
  const [search, setSearch] = useState("");
  const [lang, setLang] = useState("all");
  const [collapsed, setCollapsed] = useState({});
  const [done, setDone] = useState(loadProgress);
  const [showTop, setShowTop] = useState(false);

  // =========================================================
  // PERSIST PROGRESS
  // =========================================================

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      // Ignore localStorage errors
    }
  }, [done]);

  // =========================================================
  // BACK TO TOP
  // =========================================================

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
    };

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // =========================================================
  // TOGGLE COMPLETED
  // =========================================================

  const toggleDone = useCallback((id) => {
    setDone((prev) => {
      const next = { ...prev };

      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }

      return next;
    });
  }, []);

  // =========================================================
  // TOGGLE SECTION
  // =========================================================

  const toggleSection = (id) => {
    setCollapsed((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // =========================================================
  // BUILD SECTIONS
  // =========================================================

  const sections = useMemo(() => buildSections(asArray(course?.rows)), []);

  // =========================================================
  // SEARCH
  // =========================================================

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

  // =========================================================
  // TOTALS
  // =========================================================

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

  // =========================================================
  // COMPLETED COUNT
  // =========================================================

  const doneCount = useMemo(() => {
    let n = 0;

    sections.forEach((section) => {
      section.rows.forEach(({ id }) => {
        if (done[id]) {
          n += 1;
        }
      });
    });

    return n;
  }, [sections, done]);

  // =========================================================
  // PROGRESS
  // =========================================================

  const progress = totals.lessons
    ? Math.round((doneCount / totals.lessons) * 100)
    : 0;

  // =========================================================
  // VISIBLE ROWS
  // =========================================================

  const visibleRows = filteredSections.reduce(
    (total, section) => total + section.rows.length,
    0,
  );

  // =========================================================
  // COLLAPSED
  // =========================================================

  const allCollapsed =
    filteredSections.length > 0 &&
    filteredSections.every((section) => collapsed[section.id]);

  // =========================================================
  // TOGGLE ALL
  // =========================================================

  const toggleAll = () => {
    const next = {};

    if (!allCollapsed) {
      filteredSections.forEach((section) => {
        next[section.id] = true;
      });
    }

    setCollapsed(next);
  };

  // =========================================================
  // LANGUAGE FILTER
  // =========================================================

  const visibleLangs =
    lang === "all" ? LANGS : LANGS.filter((language) => language.key === lang);

  // =========================================================
  // UI
  // =========================================================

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
                onChange={(e) => setSearch(e.target.value)}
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
                {[{ key: "all", label: "All" }, ...LANGS].map((language) => (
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
          CONTENT
      ===================================================== */}

      <div className="mx-auto mt-6 flex max-w-[1500px] gap-6 px-3 pb-20 md:px-8">
        {/* Sidebar */}

        <aside className="hidden w-64 shrink-0 xl:block">
          <nav className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Topics
            </p>

            <ul className="space-y-0.5">
              {filteredSections.map((section) => {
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
                          sections.findIndex((x) => x.id === section.id) + 1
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

      {/* Back to top */}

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
    </div>
  );
};
/* =============================================================
   TOPIC SECTION
============================================================= */

const TopicSection = ({
  section,
  number,
  isCollapsed,
  onToggle,
  visibleLangs,
  done,
  onToggleDone,
}) => {
  const total = section.rows.length;
  const completed = section.rows.filter(({ id }) => done[id]).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section
      id={section.id}
      className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Header */}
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
                style={{ width: `${pct}%` }}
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

      {/* Body */}
      {!isCollapsed && (
        <div className="border-t border-slate-200">
          {total === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              No content available for this topic.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="w-12 border-b border-slate-200 py-3 pl-5 pr-2" />
                    <th className="w-[26%] border-b border-slate-200 px-4 py-3">
                      Topic
                    </th>
                    <th className="w-[18%] border-b border-slate-200 px-4 py-3">
                      Session
                    </th>
                    <th className="w-[26%] border-b border-slate-200 px-4 py-3">
                      Questions
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      <div className="flex items-center gap-4">
                        {visibleLangs.map((l) => (
                          <span
                            key={l.key}
                            className="flex items-center gap-1.5"
                          >
                            <span className={`h-2 w-2 rounded-full ${l.dot}`} />
                            {l.label}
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

/* =============================================================
   COURSE ROW
============================================================= */

const CourseRow = ({ row, checked, onToggle, visibleLangs }) => {
  const topicParts = String(row?.topic || "")
    .split("\n")
    .map((t) => t.trim())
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
      {/* Checkbox */}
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

      {/* Topic */}
      <td className="px-4 py-4">
        <div className="space-y-1">
          {topicParts.map((part, i) => (
            <div
              key={i}
              className={
                i === 0
                  ? `font-bold leading-snug ${
                      checked
                        ? "text-slate-400 line-through decoration-slate-300"
                        : "text-slate-900"
                    }`
                  : "text-sm text-slate-500"
              }
            >
              {part}
            </div>
          ))}
        </div>
      </td>

      {/* Session */}
      <td className="px-4 py-4">
        {session.length === 0 ? (
          <Dash />
        ) : (
          <div className="flex flex-col items-start gap-2">
            {session.map((item, i) => {
              const url = cleanUrl(item?.url);
              const title = (item?.title || "Watch").trim();
              return url ? (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <Icon
                    d={ICONS.play}
                    className="h-3 w-3"
                    fill="currentColor"
                  />
                  {title}
                </a>
              ) : (
                <span key={i} className="text-sm text-slate-500">
                  {title}
                </span>
              );
            })}
          </div>
        )}
      </td>

      {/* Questions */}
      <td className="px-4 py-4">
        {questions.length === 0 ? (
          <Dash />
        ) : (
          <ul className="space-y-1.5">
            {questions.map((item, i) => {
              const url = cleanUrl(item?.url);
              const title = (item?.title || "Open").trim();
              return (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm leading-5"
                >
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link inline-flex items-start gap-1 font-medium text-slate-700 transition hover:text-indigo-700"
                    >
                      <span className="group-hover/link:underline">
                        {title}
                      </span>
                      <Icon
                        d={ICONS.external}
                        className="mt-0.5 h-3 w-3 shrink-0 opacity-40 transition group-hover/link:opacity-100"
                      />
                    </a>
                  ) : (
                    <span className="text-slate-500">{title}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </td>

      {/* Solutions */}
      <td className="px-4 py-4">
        <SolutionChips solutions={solutions} visibleLangs={visibleLangs} />
      </td>
    </tr>
  );
};

/* =============================================================
   SOLUTION CHIPS (grouped by language)
============================================================= */

const SolutionChips = ({ solutions, visibleLangs }) => {
  const groups = visibleLangs
    .map((l) => ({ ...l, items: getSolutions(solutions, l.key) }))
    .filter((g) => g.items.length > 0);

  if (groups.length === 0) return <Dash />;

  return (
    <div className="flex flex-wrap gap-2">
      {groups.map((g) =>
        g.items.map((item, i) => {
          const url = cleanUrl(item?.url);
          const cls = `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition ${g.chip}`;
          const label = g.items.length > 1 ? `${g.label} ${i + 1}` : g.label;
          return url ? (
            <a
              key={`${g.key}-${i}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={item?.title}
              className={cls}
            >
              {label}
              <Icon d={ICONS.external} className="h-3 w-3 opacity-60" />
            </a>
          ) : (
            <span key={`${g.key}-${i}`} className={cls}>
              {label}
            </span>
          );
        }),
      )}
    </div>
  );
};

/* =============================================================
   SMALL PIECES
============================================================= */

const Dash = () => <span className="text-sm text-slate-300">—</span>;

const Stat = ({ value, label }) => (
  <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur-sm transition hover:bg-white/15">
    <div className="text-2xl font-extrabold text-white">{value}</div>
    <div className="mt-0.5 text-xs font-medium text-indigo-100/80">{label}</div>
  </div>
);

export default CourseTable;
