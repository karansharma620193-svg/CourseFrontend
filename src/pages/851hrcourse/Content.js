import { useEffect, useMemo, useRef, useState, useCallback } from "react";

import course from "../851hrcourse/course.json";

// =============================================================
// CONSTANTS
// =============================================================

const STORAGE_KEY = "course-progress-v1";

const LANGS = [
  { key: "cpp", label: "C++", dot: "bg-sky-500" },
  { key: "java", label: "Java", dot: "bg-orange-500" },
  { key: "python", label: "Python", dot: "bg-emerald-500" },
];

// Shared by the column header and every lesson row so they stay aligned
const COLUMNS =
  "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";

// =============================================================
// HELPERS
// =============================================================

const asArray = (value) => (Array.isArray(value) ? value : []);

const cleanUrl = (url) => {
  if (typeof url !== "string") return "";

  const value = url.trim();
  if (!value) return "";

  const markdownMatch = value.match(/\((https?:\/\/[^)]+)\)/);
  if (markdownMatch) return markdownMatch[1];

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
  asArray(row?.session).length === 0 &&
  asArray(row?.questions).length === 0 &&
  asArray(row?.solutions).length === 0;

const getSolutions = (solutions, language) =>
  asArray(solutions).filter((item) => {
    if (!item) return false;

    const title = String(item?.title || "").toLowerCase();

    if (language === "cpp") {
      return (
        title.includes("c++") ||
        title.includes("cpp") ||
        title.includes("c plus plus")
      );
    }

    if (language === "java") return title.includes("java");
    if (language === "python") return title.includes("python");

    return false;
  });

const buildSections = (rows) => {
  const sections = [];
  let current = null;

  rows.forEach((row, index) => {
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

      current.rows.push({ row, id: `r-${index}` });
    }
  });

  if (current) sections.push(current);

  return sections;
};

const rowMatches = (row, keyword) =>
  [
    row?.topic,
    ...asArray(row?.session).map((item) => item?.title),
    ...asArray(row?.questions).map((item) => item?.title),
    ...asArray(row?.solutions).map((item) => item?.title),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(keyword);

const loadProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
};

const YOUTUBE_ID =
  /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/;

const convertToViewerUrl = (url) => {
  if (!url) return "";

  const video = url.match(YOUTUBE_ID);
  if (video) {
    // Keeps a start time such as ?t=90 or ?t=90s
    const start = url.match(/[?&](?:t|start)=(\d+)s?(?=&|#|$)/);
    const query = start ? `?start=${start[1]}` : "";
    return `https://www.youtube.com/embed/${video[1]}${query}`;
  }

  const file = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (file) return `https://drive.google.com/file/d/${file[1]}/preview`;

  const doc = url.match(/docs\.google\.com\/document\/d\/([^/]+)/);
  if (doc) return `https://docs.google.com/document/d/${doc[1]}/preview`;

  return url;
};

const getCheer = (pct) => {
  if (pct === 100) return "🏆 Course complete. You did it!";
  if (pct >= 75) return "🚀 Final stretch. Almost there!";
  if (pct >= 50) return "🔥 Halfway done. Keep going!";
  if (pct >= 25) return "⚡ Great momentum. Don't stop now!";
  if (pct > 0) return "🌱 Nice start. Every lesson counts!";
  return "✨ Your journey starts here. Pick a topic!";
};

const SCROLLBAR = "[scrollbar-width:thin] [scrollbar-color:#94a3b8_#e2e8f0]";

const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);

// =============================================================
// SMALL COMPONENTS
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

const ICONS = {
  search: "m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  chevron: "m6 9 6 6 6-6",
  external: "M7 17 17 7M8 7h9v9",
  play: "M8 5v14l11-7z",
  check: "M5 13l4 4L19 7",
  up: "m18 15-6-6-6 6",
  close: "M6 6l12 12M18 6 6 18",
  arrow: "M5 12h14m-6-6 6 6-6 6",
};

const Dash = () => <span className="text-sm text-slate-300">—</span>;

const Bar = ({ pct, track = "bg-slate-100", className = "h-1.5" }) => (
  <div className={`overflow-hidden rounded-full ${track} ${className}`}>
    <div
      className={`h-full rounded-full transition-all duration-500 ${
        pct === 100 ? "bg-emerald-500" : "bg-indigo-500"
      }`}
      style={{ width: `${pct}%` }}
    />
  </div>
);

const Ring = ({ pct }) => (
  <div className="relative h-24 w-24 shrink-0">
    <svg
      viewBox="0 0 36 36"
      className="h-full w-full -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        strokeWidth="3"
        className="stroke-white/10"
      />
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${pct} 100`}
        className={`stroke-emerald-400 transition-all duration-700 ${pct ? "" : "opacity-0"}`}
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold tabular-nums text-white">
      {pct}%
    </span>
  </div>
);

// =============================================================
// TOPIC SIDEBAR
// =============================================================

const TopicSidebar = ({ sections, done, onSelect }) => {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean);

    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-100px 0px -65% 0px", threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, [sections]);

  const listRef = useRef(null);

  // Keep the highlighted topic visible inside the sidebar
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector(`[href="#${activeId}"]`);
    if (!link) return;

    const listBox = list.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();

    if (linkBox.top < listBox.top) list.scrollTop -= listBox.top - linkBox.top;
    else if (linkBox.bottom > listBox.bottom)
      list.scrollTop += linkBox.bottom - listBox.bottom;
  }, [activeId]);

  const goTo = (event, id) => {
    event.preventDefault();
    onSelect(id);
    setActiveId(id);
  };

  return (
    <aside className="hidden min-h-0 w-64 shrink-0 self-stretch xl:flex xl:flex-col">
      <nav className="flex min-h-0 flex-1 flex-col" aria-label="Topics">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Topics
        </p>

        <div
          ref={listRef}
          className={`min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-1 ${SCROLLBAR}`}
        >
          {sections.map((section) => {
            const total = section.rows.length;
            const completed = section.rows.filter(({ id }) => done[id]).length;
            const full = total > 0 && completed === total;
            const active = activeId === section.id;

            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(event) => goTo(event, section.id)}
                className={`block rounded-xl px-3 py-2.5 transition ${FOCUS} ${
                  active
                    ? "bg-white shadow-sm ring-1 ring-slate-200"
                    : "hover:bg-slate-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`line-clamp-2 text-[13px] leading-5 ${
                      active
                        ? "font-semibold text-indigo-700"
                        : "font-medium text-slate-600"
                    }`}
                  >
                    {section.title}
                  </span>

                  {full ? (
                    <Icon
                      d={ICONS.check}
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                    />
                  ) : (
                    <span className="shrink-0 text-[11px] leading-5 tabular-nums text-slate-400">
                      {completed}/{total}
                    </span>
                  )}
                </div>

                {completed > 0 && !full && (
                  <Bar
                    pct={percent(completed, total)}
                    track="bg-slate-200"
                    className="mt-2 h-1"
                  />
                )}
              </a>
            );
          })}
        </div>
      </nav>
    </aside>
  );
};

// =============================================================
// RESOURCE VIEWER
// =============================================================

const ResourceViewer = ({ resource, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    const blockEvent = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    const blockKeys = (event) => {
      const ctrl = event.ctrlKey || event.metaKey;
      const key = event.key?.toLowerCase();

      if (ctrl && ["c", "x", "v", "a", "s", "p", "u"].includes(key)) {
        blockEvent(event);
      }
    };

    const blocked = ["copy", "cut", "paste", "contextmenu", "dragstart"];

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keydown", blockKeys, true);
    blocked.forEach((name) => document.addEventListener(name, blockEvent));

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keydown", blockKeys, true);
      blocked.forEach((name) => document.removeEventListener(name, blockEvent));
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const url = cleanUrl(resource?.url);
  if (!url) return null;

  const viewerUrl = convertToViewerUrl(url);

  const isVideo =
    url.includes("drive.google.com/file/") ||
    url.includes("youtube.com/") ||
    url.includes("youtu.be/");

  const isDocument = url.includes("docs.google.com/document/");

  const frameProps = {
    src: viewerUrl,
    title: resource?.title,
    className: "absolute inset-0 h-full w-full border-0",
    sandbox: "allow-scripts allow-same-origin allow-forms allow-presentation",
    referrerPolicy: "strict-origin-when-cross-origin",
    loading: "lazy",
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex select-none flex-col bg-slate-950"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-400">
            {isVideo
              ? "Video"
              : isDocument
                ? "Document · View only"
                : "Resource"}
          </p>
          <h2 className="truncate text-sm font-semibold text-white md:text-base">
            {resource?.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`flex h-9 shrink-0 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-medium text-white transition hover:bg-white/20 ${FOCUS}`}
          aria-label="Close viewer"
        >
          <Icon d={ICONS.close} />
          <span className="hidden sm:inline">Close</span>
        </button>
      </div>

      {isDocument ? (
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-slate-100">
          <div
            className="relative mx-auto w-full max-w-4xl"
            style={{ height: "2600px" }}
          >
            <iframe
              {...frameProps}
              allow="autoplay; encrypted-media"
              style={{ pointerEvents: "none" }}
            />
            <div
              className="absolute inset-0 z-10"
              onMouseDown={(event) => event.preventDefault()}
            />
          </div>
        </div>
      ) : (
        <div className="relative min-h-0 flex-1 bg-black">
          <iframe
            {...frameProps}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
      )}

      {isDocument && (
        <div className="shrink-0 border-t border-white/10 px-4 py-2 text-center text-xs text-slate-400">
          Protected content · Copy and selection disabled · Scroll to view more
        </div>
      )}
    </div>
  );
};

// =============================================================
// SOLUTION CHIPS
// =============================================================

const SolutionChips = ({ solutions, visibleLangs, onOpenViewer }) => {
  const items = visibleLangs.flatMap((language) => {
    const matches = getSolutions(solutions, language.key);

    return matches.map((item, index) => ({
      key: `${language.key}-${index}`,
      dot: language.dot,
      label:
        matches.length > 1 ? `${language.label} ${index + 1}` : language.label,
      title: item?.title,
      url: cleanUrl(item?.url),
    }));
  });

  if (!items.length) return <Dash />;

  const chip =
    "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ key, dot, label, title, url }) =>
        url ? (
          <button
            key={key}
            type="button"
            onClick={() => onOpenViewer({ title: title || label, url })}
            title={title || label}
            className={`${chip} transition hover:border-indigo-300 hover:bg-indigo-50 ${FOCUS}`}
          >
            <span className={`h-2 w-2 rounded-full ${dot}`} />
            {label}
          </button>
        ) : (
          <span key={key} className={`${chip} opacity-50`}>
            <span className={`h-2 w-2 rounded-full ${dot}`} />
            {label}
          </span>
        ),
      )}
    </div>
  );
};

// =============================================================
// COURSE ROW
// =============================================================

const Cell = ({ label, empty, children }) => (
  <div className={`min-w-0 ${empty ? "hidden lg:block" : ""}`}>
    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 lg:hidden">
      {label}
    </p>
    {children}
  </div>
);

const CourseRow = ({ row, checked, onToggle, visibleLangs, onOpenViewer }) => {
  const [heading, ...details] = String(row?.topic || "")
    .split("\n")
    .map((text) => text.trim())
    .filter(Boolean);

  const session = asArray(row?.session);
  const questions = asArray(row?.questions);
  const solutions = asArray(row?.solutions);

  return (
    <li
      className={`flex gap-3 border-t border-slate-100 px-4 py-4 transition sm:px-5 ${
        checked ? "bg-emerald-50/40" : "hover:bg-slate-50/70"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={checked}
        aria-label={checked ? "Mark as not done" : "Mark as done"}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${FOCUS} ${
          checked
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 bg-white text-transparent hover:border-emerald-400 hover:text-emerald-400"
        }`}
      >
        <Icon d={ICONS.check} className="h-3.5 w-3.5" />
      </button>

      <div className={`grid min-w-0 flex-1 grid-cols-1 gap-4 ${COLUMNS}`}>
        {/* Lesson */}
        <div className="min-w-0">
          <p
            className={`text-sm font-semibold leading-6 ${
              checked ? "text-slate-500" : "text-slate-900"
            }`}
          >
            {heading}
          </p>
          {details.map((part, index) => (
            <p key={index} className="text-xs leading-5 text-slate-500">
              {part}
            </p>
          ))}
        </div>

        <Cell label="Session" empty={!session.length}>
          {!session.length ? (
            <Dash />
          ) : (
            <div className="flex flex-col items-start gap-2">
              {session.map((item, index) => {
                const url = cleanUrl(item?.url);
                const title = (item?.title || "Watch").trim();

                return url ? (
                  <button
                    key={index}
                    type="button"
                    onClick={() => onOpenViewer({ title, url })}
                    className={`inline-flex max-w-full items-center gap-2 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-left text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 ${FOCUS}`}
                  >
                    <Icon
                      d={ICONS.play}
                      className="h-3 w-3 shrink-0"
                      fill="currentColor"
                    />
                    {title}
                  </button>
                ) : (
                  <span key={index} className="text-sm text-slate-500">
                    {title}
                  </span>
                );
              })}
            </div>
          )}
        </Cell>

        <Cell label="Questions" empty={!questions.length}>
          {!questions.length ? (
            <Dash />
          ) : (
            <ul className="space-y-1.5">
              {questions.map((item, index) => {
                const url = cleanUrl(item?.url);
                const title = (item?.title || "Open").trim();

                return (
                  <li key={index} className="text-sm leading-5">
                    {url ? (
                      <button
                        type="button"
                        onClick={() => onOpenViewer({ title, url })}
                        className={`group inline-flex items-start gap-1 text-left text-slate-700 hover:text-indigo-700 ${FOCUS}`}
                      >
                        <span className="group-hover:underline">{title}</span>
                        <Icon
                          d={ICONS.external}
                          className="mt-1 h-3 w-3 shrink-0 opacity-40"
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
        </Cell>

        <Cell label="Solutions" empty={!solutions.length}>
          <SolutionChips
            solutions={solutions}
            visibleLangs={visibleLangs}
            onOpenViewer={onOpenViewer}
          />
        </Cell>
      </div>
    </li>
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
  const pct = percent(completed, total);
  const full = total > 0 && completed === total;

  return (
    <section
      id={section.id}
      className="scroll-mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:scroll-mt-0"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!isCollapsed}
        className="flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-slate-50 focus-visible:bg-indigo-50 focus-visible:outline-none sm:px-5"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
            full ? "bg-emerald-500 text-white" : "bg-indigo-50 text-indigo-700"
          }`}
        >
          {full ? <Icon d={ICONS.check} className="h-5 w-5" /> : number}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-6 text-slate-900 md:text-lg">
            {section.title}
          </span>
          <span className="block text-xs text-slate-500">
            {completed} of {total} lessons done
          </span>
        </span>

        {total > 0 && (
          <span className="hidden w-36 shrink-0 items-center gap-2 sm:flex">
            <Bar pct={pct} className="h-1.5 flex-1" />
            <span className="w-9 text-right text-xs font-semibold tabular-nums text-slate-500">
              {pct}%
            </span>
          </span>
        )}

        <Icon
          d={ICONS.chevron}
          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
            isCollapsed ? "-rotate-90" : ""
          }`}
        />
      </button>

      {!isCollapsed &&
        (total === 0 ? (
          <p className="border-t border-slate-100 p-5 text-sm text-slate-500">
            No content available for this topic.
          </p>
        ) : (
          <>
            {/* Column headings (large screens) */}
            <div className="hidden gap-3 border-t border-slate-100 bg-slate-50 px-5 py-2.5 lg:flex">
              <span className="w-6 shrink-0" />
              <div
                className={`grid flex-1 gap-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 ${COLUMNS}`}
              >
                <span>Lesson</span>
                <span>Session</span>
                <span>Questions</span>
                <span>Solutions</span>
              </div>
            </div>

            <ul>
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
            </ul>
          </>
        ))}
    </section>
  );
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
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      // Ignore localStorage errors
    }
  }, [done]);

  const panelRef = useRef(null); // toolbar + sidebar + table
  const tableRef = useRef(null); // the scrolling lesson table

  // On phones the whole page scrolls; on larger screens only the table does
  const updateShowTop = () =>
    setShowTop(
      window.scrollY > 600 || (tableRef.current?.scrollTop || 0) > 600,
    );

  useEffect(() => {
    window.addEventListener("scroll", updateShowTop, { passive: true });

    return () => window.removeEventListener("scroll", updateShowTop);
  }, []);

  const scrollToTop = () => {
    tableRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleDone = useCallback((id) => {
    setDone((previous) => {
      const next = { ...previous };

      if (next[id]) delete next[id];
      else next[id] = true;

      return next;
    });
  }, []);

  const closeViewer = useCallback(() => setViewer(null), []);

  const toggleSection = (id) =>
    setCollapsed((previous) => ({ ...previous, [id]: !previous[id] }));

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    const table = tableRef.current;
    if (!target) return;

    // Phones: the table has no scrollbar of its own
    if (!table || getComputedStyle(table).overflowY !== "auto") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Bring the panel into view, then scroll inside the table
    window.scrollTo({
      top: window.scrollY + panelRef.current.getBoundingClientRect().top,
      behavior: "smooth",
    });
    table.scrollTo({
      top:
        table.scrollTop +
        target.getBoundingClientRect().top -
        table.getBoundingClientRect().top,
      behavior: "smooth",
    });
  };

  const sections = useMemo(() => buildSections(asArray(course?.rows)), []);

  const keyword = search.trim().toLowerCase();

  // Start search results from the top of the table
  useEffect(() => {
    if (keyword && tableRef.current) tableRef.current.scrollTop = 0;
  }, [keyword]);

  const filteredSections = useMemo(() => {
    if (!keyword) return sections;

    return sections
      .map((section) => ({
        ...section,
        rows: section.title.toLowerCase().includes(keyword)
          ? section.rows
          : section.rows.filter(({ row }) => rowMatches(row, keyword)),
      }))
      .filter(
        (section) =>
          section.rows.length > 0 ||
          section.title.toLowerCase().includes(keyword),
      );
  }, [sections, keyword]);

  const allRows = useMemo(
    () => sections.flatMap((section) => section.rows),
    [sections],
  );

  const totalQuestions = useMemo(
    () =>
      allRows.reduce((sum, { row }) => sum + asArray(row?.questions).length, 0),
    [allRows],
  );

  const doneCount = allRows.filter(({ id }) => done[id]).length;
  const progress = percent(doneCount, allRows.length);

  const visibleRows = filteredSections.reduce(
    (sum, s) => sum + s.rows.length,
    0,
  );

  // First topic that still has an unfinished lesson
  const nextSection = sections.find((section) =>
    section.rows.some(({ id }) => !done[id]),
  );

  const resume = () => {
    setSearch("");
    setCollapsed((previous) => ({ ...previous, [nextSection.id]: false }));
    // Wait for the full list to render before scrolling
    setTimeout(() => scrollToSection(nextSection.id), 50);
  };

  const allCollapsed =
    filteredSections.length > 0 &&
    filteredSections.every((section) => collapsed[section.id]);

  const toggleAll = () => {
    const next = {};

    if (!allCollapsed) {
      filteredSections.forEach((section) => {
        next[section.id] = true;
      });
    }

    setCollapsed(next);
  };

  const visibleLangs =
    lang === "all" ? LANGS : LANGS.filter((language) => language.key === lang);

  const stats = [
    [sections.length, "topics"],
    [allRows.length, "lessons"],
    [totalQuestions, "questions"],
    ["800+", "hours"],
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <header className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.35),transparent_60%)]" />

        <div className="relative mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-10 md:px-8 md:py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
              Premium DSA Course
            </p>
            <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">
              {course?.title}
            </h1>
            <p className="mt-3 text-base text-slate-300">
              DSA + Online Assessment + Competitive Programming
            </p>

            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {stats.map(([value, label]) => (
                <div key={label} className="flex items-baseline gap-1.5">
                  <dd className="text-xl font-bold text-white">{value}</dd>
                  <dt className="text-sm text-slate-400">{label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-white/10 bg-white/5 p-5 lg:w-96">
            <div className="flex items-center gap-5">
              <Ring pct={progress} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  Your progress
                </p>
                <p className="text-sm text-slate-400">
                  {doneCount} of {allRows.length} lessons
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-300">
                  {getCheer(progress)}
                </p>
              </div>
            </div>

            {nextSection && (
              <button
                type="button"
                onClick={resume}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 ${FOCUS}`}
              >
                {doneCount ? "Continue learning" : "Start learning"}
                <Icon d={ICONS.arrow} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toolbar and course content fill the screen on larger displays */}
      <div
        ref={panelRef}
        className="md:sticky md:top-0 md:flex md:h-dvh md:flex-col"
      >
        {/* Toolbar */}
        <div className="z-30 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 md:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon d={ICONS.search} />
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search topics, sessions, questions..."
                aria-label="Search the course"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <Icon d={ICONS.close} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-500">
                {visibleRows} lessons · {filteredSections.length} topics
              </span>

              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {[{ key: "all", label: "All" }, ...LANGS].map((language) => (
                  <button
                    key={language.key}
                    type="button"
                    onClick={() => setLang(language.key)}
                    aria-pressed={lang === language.key}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${FOCUS} ${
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
                type="button"
                onClick={toggleAll}
                disabled={!!keyword}
                className={`rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40 ${FOCUS}`}
              >
                {allCollapsed ? "Expand all" : "Collapse all"}
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto flex w-full max-w-[1440px] items-start gap-6 px-3 pb-20 pt-6 md:min-h-0 md:flex-1 md:px-8 md:pb-4 md:pt-4">
          <TopicSidebar
            sections={filteredSections}
            done={done}
            onSelect={scrollToSection}
          />

          <main
            ref={tableRef}
            onScroll={updateShowTop}
            className={`min-w-0 flex-1 space-y-4 md:h-full md:overflow-y-auto md:pr-2 ${SCROLLBAR}`}
          >
            {filteredSections.map((section, index) => (
              <TopicSection
                key={section.id}
                section={section}
                number={
                  keyword
                    ? sections.findIndex((s) => s.id === section.id) + 1
                    : index + 1
                }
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
                <h3 className="text-lg font-bold">No topics found</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Nothing matches "{search}". Try a different keyword.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className={`mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 ${FOCUS}`}
                >
                  Clear search
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition hover:bg-indigo-600 ${FOCUS}`}
          aria-label="Back to top"
        >
          <Icon d={ICONS.up} className="h-5 w-5" />
        </button>
      )}

      {viewer && <ResourceViewer resource={viewer} onClose={closeViewer} />}
    </div>
  );
};

export default CourseTable;
