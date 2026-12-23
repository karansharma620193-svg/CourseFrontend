import React from "react";

import StudyPlanTableDec from "../PageSegment/PageFourth";

// Google Fonts: Plus Jakarta Sans (headings) + Inter (body)
const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

.dsa-plan { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.dsa-plan .font-heading { font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif; letter-spacing: -0.02em; }
`;

const mustWatchLinks = [
  {
    label: "Roadmap Video: Link 1",
    tag: "Must Watch",
    href: "https://drive.google.com/file/d/16_arKkdOu7SkVeQ_6C7lux3lK-tlP3oU/view?usp=sharing",
  },
  {
    label: "Roadmap Video: Link 2",
    tag: "Must Watch",
    href: "https://drive.google.com/file/d/1TJNiXYBMSNVsBR5foj8_hMlMQcKixlif/view",
  },
  {
    label: "Roadmap Document",
    tag: "Must Read",
    href: "https://docs.google.com/document/d/1BELhqWnCV8NDUrrSzgOLadw52luSX0Zo8RS6nKWD6Jk/edit?tab=t.0",
  },
  {
    label: "Guide 1",
    tag: "Must Watch",
    href: "https://drive.google.com/file/d/1wwetU56GjlIeNRa__VeRrzdFoEItdxUa/view?usp=sharing",
  },
  {
    label: "Guide 2",
    tag: "Must Watch",
    href: "https://drive.google.com/file/d/1iEyCxG_PzwBs5Kb6JTRha0RDmZmTnB6n/view?usp=sharing",
  },
  {
    label: "Guide 3",
    tag: "Must Watch",
    href: "https://drive.google.com/file/d/1V2vpzwZrixIj4F5YILn8AODwbsc4Y13V/view?usp=sharing",
  },
];

const planSteps = [
  {
    title: "Warmup Course",
    text: "Complete this warmup course before starting the Pro DSA Plan.",
    href: "https://docs.google.com/document/d/1DMJKY_L2wem72ygUCao4IpZ7_jOW9LxZMyOPlH-gZQA/edit",
    cta: "Open warmup course",
  },
  {
    title: "851-Hour Structured Course",
    text: "Intermediate to Hard level DSA + OA + CP, fully structured.",
    href: "https://docs.google.com/document/d/1SosypDZMd652GT3AOHnBDLHdj66ST78-5eysJi7VQq8/edit?usp=drivesdk",
    cta: "Open course",
  },
  {
    title: "Kumar K Interview DSA Sheet",
    text: "Standard interview-focused DSA problem sheet.",
    href: "https://docs.google.com/spreadsheets/d/1Cbzz94wljkGSHJ3XS0xXvbdLKz0L2yGr/edit?gid=451760203#gid=451760203",
    cta: "Open sheet",
  },
];

const ExternalIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const DSAStudyPlanAugust = () => {
  return (
    <>
      <style>{fontStyles}</style>

      <div className="dsa-plan max-w-4xl mx-auto px-4 sm:px-6 py-8 bg-white text-slate-700">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-red-900 p-8 sm:p-10 mb-8 shadow-lg">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-red-200 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-4">
            Pro Plan
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            Structure of Pro DSA Plan
          </h1>
          <h2 className="font-heading text-lg sm:text-xl font-semibold text-red-200 mt-1">
            Hard Level DSA + OA + CP
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">
            It is compulsory to watch this set of videos to understand the best
            roadmap for the Pro DSA Plan:{" "}
            <span className="font-semibold text-white">
              DSA + OA + CP + Higher Level Thinking Skills
            </span>
            .
          </p>
        </div>

        {/* Must Watch / Must Read */}
        <section className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-6 w-1 rounded-full bg-red-600" />
            <h3 className="font-heading text-xl font-bold text-slate-900">
              Start Here: Compulsory Resources
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mustWatchLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition hover:border-red-300 hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">
                    {item.label}
                  </p>
                  <span
                    className={`inline-block mt-1 text-xs font-semibold rounded-full px-2 py-0.5 ${
                      item.tag === "Must Read"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <span className="text-slate-400 group-hover:text-red-600 transition">
                  <ExternalIcon />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* OA Roadmap */}
        <section className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900">
                Specific Roadmap for OA
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Focused online assessment preparation strategy.
              </p>
            </div>
            <a
              href="https://www.youtube.com/watch?v=I6FKSXOEUPs&ab_channel=KumarK%5BAmazon%5D"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Watch on YouTube
              <ExternalIcon />
            </a>
          </div>
        </section>

        {/* Step-by-step plan */}
        <section className="mb-4">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-6 w-1 rounded-full bg-red-600" />
            <h3 className="font-heading text-xl font-bold text-slate-900">
              Your Step-by-Step Plan
            </h3>
          </div>

          <ol className="space-y-4">
            {planSteps.map((step, index) => (
              <li
                key={step.href}
                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 font-heading text-base font-bold text-white">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-heading text-base font-bold text-slate-900">
                    {step.title}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">{step.text}</p>
                  <a
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-800"
                  >
                    {step.cta}
                    <ExternalIcon />
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* <StudyPlanTableDec /> */}
    </>
  );
};

export default DSAStudyPlanAugust;
