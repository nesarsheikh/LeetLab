export const SUPPORTED_LANGUAGES = [
  {
    id: "python",
    name: "Python",
    extension: "py",
  },
  {
    id: "cpp",
    name: "C++",
    extension: "cpp",
  },
  {
    id: "java",
    name: "Java",
    extension: "java",
  },
  {
    id: "javascript",
    name: "JavaScript",
    extension: "js",
  },
  {
    id: "c",
    name: "C",
    extension: "c",
  },
];

export const getLanguageId = (language) => {
  const languages = {
    python: 71,
    cpp: 54,
    java: 62,
    javascript: 63,
    c: 50,
  };

  return languages[language?.toLowerCase()] || 71;
};
