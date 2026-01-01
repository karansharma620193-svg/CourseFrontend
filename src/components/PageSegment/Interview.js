import React from "react";

export default function InterviewPrep() {
  const videoSections = [
    {
      title: "Java Interview Free Questions 1",
      link: "https://drive.google.com/file/d/1410D04xszc0g03kGZUW5P8a1vFKKG60z/view?usp=sharing",
    },
    {
      title: "Java Interview Free Questions 2",
      link: "https://drive.google.com/file/d/1YFBYXzC4BYsU2fSSNvgE-vAf8gXxjNYb/view?usp=sharing",
    },
    {
      title: "Java Interview Free Questions 3",
      link: "https://drive.google.com/file/d/19d9QOUGU_a7x8lxkAQP8Tz2M-F6fUX60/view?usp=sharing",
    },
    {
      title: "Java Interview Free Questions 4",
      link: "https://drive.google.com/file/d/128ZXUF8C-nvvQLI3Jd3M3XhUbqRVlxPk/view?usp=sharing",
    },
    {
      title: "Java Interview Free Questions 5",
      link: "https://drive.google.com/file/d/1L8Fs_jxOXxWdylP8jtXaPBLx-us4Aadt/view?usp=sharing",
    },
    {
      title: "Java Interview Free Questions 6",
      link: "https://drive.google.com/file/d/1LmkmWksxPun1oArDBg9zYFFs7FPeTsUJ/view?usp=sharing",
    },
  ];

  const experienceLinks = [
    {
      text: "Link",
      url: "https://docs.google.com/document/d/1nQb3mkOnP8a6B_RnBAb33F8T5_wlbmBf1wEdKK9hWos/edit",
    },
    {
      text: "Link",
      url: "https://docs.google.com/document/d/1BQKOF7JxGY-glf3ipjvSpC2UL6oPQ6ZcCLRs912JXCk/edit",
    },
    {
      text: "Link",
      url: "https://docs.google.com/document/d/139wX4PejtcIqz9Fkp6JQm1nv3cu4G_lhrBriaMZdqu4/edit",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">INTERVIEW</h1>
        <div className="w-24 h-1 bg-blue-500 mx-auto"></div>
      </div>

      {/* Video Section */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <span className="text-red-500 mr-2 text-xl">▶️</span>
          <span className="text-lg font-semibold text-gray-700">
            Watch this video before coding interview (
            <a
              href="https://drive.google.com/file/d/1UcZasHMtK4fhErvVamKA6Cb3fuDuBMJV/view"
              className="text-blue-600 hover:text-blue-800 underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch This Video
            </a>
            )
          </span>
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-blue-50 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <span className="text-green-500 mr-2 text-xl">✅</span>
          Key Interview Guidelines
        </h2>

        <div className="space-y-3 text-gray-700">
          <p>
            <strong>0.</strong> Always know the total duration of the DSA coding
            interview you are going into and the number of questions that may be
            asked.
          </p>

          <p>
            <strong>1.</strong> When a question is asked, think in terms of
            multiple approaches—brute force and optimized solutions. One
            approach is to explain everything in detail and then code. A smarter
            approach is to first check how much time is left. If time is
            limited, briefly explain all approaches along with their time and
            space complexities, and discuss with the interviewer which approach
            to code instead of coding everything.
          </p>

          <p>
            <strong>2.</strong> Follow all coding etiquette and best practices
            (as taught in coding etiquette videos). Always write your thought
            process, and clearly mention time and space complexities. This
            creates a good impression even if you do not fully code the
            brute-force solution.
          </p>

          <p>
            <strong>3.</strong> Before the interview, go through recent
            interview experiences of the company for the role you are applying
            for, and revise the most frequently asked standard interview
            problems from those topics.
          </p>

          <p>
            <strong>4.</strong> After analyzing interviews of hundreds of
            students, these mistakes have been commonly observed and repeated by
            many candidates.
          </p>

          <p>
            <strong>5.</strong> Have faith in God.
          </p>

          <p>
            ➜ Before attending any interview, thoroughly review interview
            experiences of that company.
          </p>

          <p>
            ➜ Prepare your introduction, projects, and internship/work
            experience in detail, including possible cross-questions that may be
            asked.
          </p>

          <p className="bg-red-100 text-red-700 px-3 py-2 rounded font-medium">
            ➜ THEN revise all your DSA revision notes and have faith in God.
          </p>
        </div>
      </div>

      {/* Behavioral Questions */}
      <div className="mb-8">
        <div className="bg-yellow-50 p-4 rounded-lg">
          <p className="text-gray-700 mb-2">
            <strong>
              HR + Managerial round prep: Get full knowledge of the company and
              their recent news before attending this round!
            </strong>
          </p>

          <ul className="list-disc list-inside space-y-1 text-blue-600">
            <li>
              <a
                href="https://www.desiqna.in/8362/amazon-behavioural-questions-leadership-principles-question"
                className="hover:underline"
              >
                Link
              </a>
            </li>
            <li>
              <a
                href="https://www.desiqna.in/8365/round-questions-behavioural-leadership-questions-interviews"
                className="hover:underline"
              >
                Link
              </a>
            </li>
            <li>
              <a
                href="https://www.interviewbit.com/hr-interview-questions/"
                className="hover:underline"
              >
                Link
              </a>
            </li>
          </ul>

          <p className="mt-3">
            ➜{" "}
            <a
              href="https://github.com/ashishps1/awesome-behavioral-interviews"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 font-medium hover:underline"
            >
              https://github.com/ashishps1/awesome-behavioral-interviews
            </a>
          </p>
        </div>
      </div>

      {/* Technical Preparation */}
      {/* ===================== Miscellaneous ===================== */}

      {/* Footer Note */}
      <div className="text-center text-gray-500 text-sm mt-8 p-4 bg-gray-50 rounded-lg">
        <p>
          Remember: Practice makes perfect. Good luck with your interview
          preparation! 🚀
        </p>
      </div>
    </div>
  );
}
