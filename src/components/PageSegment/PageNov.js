import React from "react";

const resources = [
  {
    label: "Main course website",
    links: [{ text: "kumarkdsacourse.in", href: "https://kumarkdsacourse.in" }],
  },
  {
    label: "851-hour structured course for hard-level DSA + OA + CP",
    links: [
      {
        text: "Open course document",
        href: "https://docs.google.com/document/d/1pah7XTVXTdviSja_i1tRdDoWZiFL3FoHwvsv8mpeDZo/edit?tab=t.0",
      },
    ],
  },
  {
    label: "Connect with Kumar K sir",
    links: [
      { text: "Instagram", href: "https://www.instagram.com/kumark_desiqna/" },
      { text: "YouTube", href: "https://www.youtube.com/@kumarkdsa" },
      { text: "X", href: "https://x.com/KaranKu37565867" },
      {
        text: "DesiQNA Instagram",
        href: "https://www.instagram.com/desiqna_official/",
      },
    ],
  },
];

const prizes = [
  {
    title: "Cracks a package of 15 LPA or more",
    reward: "Ultimate prize and special felicitation",
  },
  {
    title: "Achieves a good rank in a coding contest or a good rating",
    reward: "Super prize and special felicitation",
  },
  {
    title: "Cracks a package of 11 LPA or more",
    reward: "Big prize and special felicitation",
  },
  {
    title: "Cracks a package of 8 LPA or more",
    reward: "Felicitation",
  },
];

const linkClass =
  "text-blue-800 underline decoration-blue-300 underline-offset-4 hover:decoration-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm";

const CourseInfoNov = () => (
  <div className="min-h-screen bg-slate-100 px-4 py-10 md:py-16 text-slate-800">
    <main className="mx-auto max-w-3xl bg-white border border-slate-200 shadow-sm">
      {/* Top rule */}
      <div className="h-1.5 bg-red-700" />

      <div className="px-6 py-10 md:px-14 md:py-14">
        {/* Notice */}
        <p className="mx-auto max-w-2xl text-center text-base md:text-lg font-semibold leading-relaxed text-red-700">
          This course, training and mentoring programme is among the most
          efficient in the country. If you work daily, exactly as per the
          personalised schedule given by Kumar K sir during 1-1 mentoring, and
          keep faith in God, no force in this world can stop you.
        </p>

        {/* Title */}
        <header className="mt-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            November
          </h1>
          <p className="mt-4 text-lg md:text-xl italic text-slate-600">
            “The best way to get what you want is by deserving it.”
          </p>
        </header>

        <hr className="my-12 border-slate-200" />

        {/* Resources */}
        <section aria-labelledby="resources-heading">
          <h2
            id="resources-heading"
            className="text-xl font-bold text-slate-900"
          >
            Course resources
          </h2>
          <ol className="mt-6 space-y-6">
            {resources.map((item, i) => (
              <li key={item.label} className="flex gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium text-slate-900">{item.label}</p>
                  <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                    {item.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        {l.text}
                      </a>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <hr className="my-12 border-slate-200" />

        {/* Prizes */}
        <section aria-labelledby="prizes-heading">
          <h2 id="prizes-heading" className="text-xl font-bold text-slate-900">
            Special prizes for cohort students
          </h2>
          <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {prizes.map((p) => (
              <div
                key={p.title}
                className="grid gap-1 py-5 md:grid-cols-2 md:gap-8"
              >
                <dt className="font-semibold text-slate-900">
                  Student who{" "}
                  {p.title.charAt(0).toLowerCase() + p.title.slice(1)}
                </dt>
                <dd className="text-slate-700 md:border-l-2 md:border-red-700 md:pl-6">
                  {p.reward}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Closing */}
        <section className="mt-12 bg-slate-50 border border-slate-200 px-6 py-6">
          <p className="leading-relaxed text-slate-800">
            When you achieve a milestone, report it to Kumar K sir so that we
            can give you your prize.
          </p>
          <p className="mt-3 font-semibold text-slate-900">
            Contact:{" "}
            <a href="tel:+918879355057" className={linkClass}>
              +91 88793 55057
            </a>
          </p>
        </section>
      </div>
    </main>
  </div>
);

export default CourseInfoNov;
