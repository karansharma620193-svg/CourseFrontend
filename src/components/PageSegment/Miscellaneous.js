const Miscellaneous = () => {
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
      text: "Experience Doc 1",
      url: "https://docs.google.com/document/d/1nQb3mkOnP8a6B_RnBAb33F8T5_wlbmBf1wEdKK9hWos/edit",
    },
    {
      text: "Experience Doc 2",
      url: "https://docs.google.com/document/d/1BQKOF7JxGY-glf3ipjvSpC2UL6oPQ6ZcCLRs912JXCk/edit",
    },
    {
      text: "Experience Doc 3",
      url: "https://docs.google.com/document/d/139wX4PejtcIqz9Fkp6JQm1nv3cu4G_lhrBriaMZdqu4/edit",
    },
  ];

  return (
    <section className="space-y-10">
      {/* ===================== Miscellaneous ===================== */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Miscellaneous</h2>
      </div>

      {/* ===================== Java Interview Videos ===================== */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Java Interview Questions (Videos)
        </h3>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videoSections.map((video, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200 p-4 rounded-lg hover:shadow-md transition-shadow"
            >
              <a
                href={video.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
              >
                <span className="mr-2">▶️</span>
                {video.title}
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* ===================== Previous Work Experience ===================== */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <span className="text-orange-500 mr-2">⏰</span>
          Previous Work Experience
        </h3>

        <div className="bg-blue-50 p-5 rounded-lg space-y-6">
          <p className="text-gray-700">
            These resources help you explain your previous work experience,
            projects, and system design discussions during interviews.
          </p>

          {/* Experience Docs */}
          <div>
            <p className="font-semibold text-gray-800 mb-3">
              Java Backend SDE-2 – Selected Candidate Experiences:
            </p>

            <div className="flex flex-wrap gap-2">
              {experienceLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline bg-white px-3 py-1 rounded border"
                >
                  {link.text}
                </a>
              ))}
            </div>
          </div>

          {/* Explanation Guide */}
          <div>
            <p className="font-semibold text-gray-800 mb-2">
              How to articulate and explain your Java work experience:
            </p>

            <a
              href="https://drive.google.com/file/d/1FchR0eagMnlHTP9wVyDQLfOVmNPKqM6r/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-blue-600 hover:text-blue-800 underline bg-white px-3 py-1 rounded border"
            >
              View Guide
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Miscellaneous;
