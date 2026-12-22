// All page content lives here. Figures come from the resume and the manuscript.

export const links = {
  email: "vighneshprasad12@gmail.com",
  linkedin: "https://www.linkedin.com/in/vighnesh-prasad-3ba56a2a5",
  github: "https://github.com/vighnesh2005",
  resume: "/resume.pdf",
};

export const journey = [
  {
    when: "2020 to 2021",
    title: "The Athena School",
    text: "High school. Maths and science first, running everywhere always.",
    photo: { src: "/athena-large.webp", width: 1500, height: 622, alt: "The Athena School building under a clear sky" },
  },
  {
    when: "2021 to 2023",
    title: "Sri Chaitanya Junior College",
    text: "Maths, physics and chemistry before breakfast. Finished with a 97.6 percentile in JEE.",
    photo: { src: "/sri-chaitanya-large.webp", width: 1036, height: 776, alt: "Sri Chaitanya Junior College building" },
  },
  {
    when: "2023 to 2027",
    title: "IIITDM Kurnool",
    text: "B.Tech in Computer Science and Engineering, CGPA 8.6 out of 10. Shipping products, contests and a research paper.",
    photo: { src: "/iiitdmk.jpg", width: 1400, height: 700, alt: "IIITDM Kurnool campus" },
  },
  {
    when: "2027",
    title: "Your engineering team",
    text: "Graduating and ready to join. This frame is waiting for your office.",
  },
];

export const internship = {
  role: "Software Engineering Intern at Viksit Consulting",
  when: "May to July 2026",
  tools: [
    {
      id: "sort",
      title: "Statement classifier",
      text: "Reads bank statements from scans, PDFs and Excel files, then sorts every transaction. It tries patterns first, then merchants it remembers, and asks an LLM only when it is unsure.",
    },
    {
      id: "report",
      title: "Business analysis platform",
      text: "Clients take one assessment and get a PDF of suggestions for their business. I built the backend, with separate access for admins, sales reps and clients. Real clients use it.",
    },
    {
      id: "tax",
      title: "Tax forecaster",
      text: "Predicts how much income tax will be due from past financial data. I built the backend, using ARIMA and other time-series methods.",
    },
    {
      id: "site",
      title: "Branch landing page",
      text: "An animated, multi-section site for the local branch. It is live and used to promote the business.",
    },
  ],
};

export const proof = {
  viksit: "Viksit internship",
  kinetic: "Kinetic-GNN",
  studify: "Studify",
  gathr: "Gathr",
  codebuddy: "CodeBuddy",
  ofms: "File Manager",
};

export const skillGroups = [
  {
    name: "What people see",
    skills: [
      { name: "React", icon: "/react.svg", used: ["studify", "gathr", "codebuddy", "ofms"] },
      { name: "Next.js", icon: "/nextdotjs.svg", used: ["gathr", "codebuddy", "ofms"] },
      { name: "JavaScript", icon: "/javascript.svg", used: ["gathr", "codebuddy", "ofms"] },
      { name: "TypeScript", used: [] },
      { name: "Tailwind CSS", icon: "/tailwindcss.svg", used: ["codebuddy", "ofms"] },
      { name: "HTML and CSS", icon: "/html5.svg", used: ["studify", "gathr", "codebuddy", "ofms"] },
      { name: "Redux Toolkit", used: [] },
    ],
  },
  {
    name: "What runs behind it",
    skills: [
      { name: "Node.js", icon: "/nodedotjs.svg", used: ["gathr", "codebuddy"] },
      { name: "Express", used: ["gathr", "codebuddy"] },
      { name: "FastAPI", icon: "/fastapi.svg", used: ["studify", "ofms"] },
      { name: "Flask", icon: "/flask.svg", used: [] },
      { name: "Judge0", used: ["codebuddy", "ofms"] },
    ],
  },
  {
    name: "Where data lives",
    skills: [
      { name: "PostgreSQL", used: ["gathr"] },
      { name: "MongoDB", icon: "/mongodb.svg", used: ["codebuddy"] },
      { name: "Redis", used: ["codebuddy"] },
      { name: "SQLite", used: ["ofms"] },
      { name: "MySQL", icon: "/mysql.svg", used: [] },
      { name: "Oracle DB", used: [] },
    ],
  },
  {
    name: "What makes it think",
    skills: [
      { name: "Python", icon: "/python.svg", used: ["kinetic", "studify", "ofms"] },
      { name: "PyTorch", used: ["kinetic"] },
      { name: "Graph neural networks", used: ["kinetic"] },
      { name: "LangChain", used: ["studify"] },
      { name: "Vector search", used: ["studify"] },
      { name: "Time-series forecasting", used: ["viksit"] },
      { name: "Gemini API", used: ["studify", "ofms"] },
    ],
  },
  {
    name: "Everyday tools",
    skills: [
      { name: "C++", icon: "/cplusplus.svg", used: [] },
      { name: "Git", icon: "/git.svg", used: ["kinetic", "studify", "gathr", "codebuddy", "ofms"] },
      { name: "Docker", used: [] },
      { name: "Linux", used: [] },
      { name: "Postman", icon: "/postman.svg", used: [] },
    ],
  },
];

export const codingStats = [
  { value: "500+", label: "DSA problems solved on LeetCode and GeeksforGeeks" },
  { value: "1800+", label: "LeetCode contest rating" },
  { value: "3 star", label: "on CodeChef, after 20+ contests" },
  { value: "Top 2400", label: "all-India rank in GATE CSE 2026" },
];

export const research = {
  routes: [
    {
      id: "pass",
      label: "Slips through",
      text: "Caffeine is small enough to cross the membrane on its own and carry on to the brain.",
    },
    {
      id: "b1",
      label: "Pumped out by ABCB1",
      text: "ABCB1, also called P-gp, catches the cancer drug paclitaxel inside the membrane and throws it back into the blood.",
    },
    {
      id: "g2",
      label: "Pumped out by ABCG2",
      text: "ABCG2, also called BCRP, does the same to other drugs, such as mitoxantrone.",
    },
  ],
  // id picks the colour; the sentence finishes "ranks ...".
  results: [
    { id: "pass", name: "Crosses the barrier", auc: 0.919, sd: 0.005, pair: "a drug that crosses above one that does not" },
    { id: "b1", name: "Pumped by ABCB1", auc: 0.876, sd: 0.004, pair: "a drug ABCB1 pumps out above one it leaves alone" },
    { id: "g2", name: "Pumped by ABCG2", auc: 0.843, sd: 0.015, pair: "a drug ABCG2 pumps out above one it leaves alone" },
    { id: "b1", name: "Blocks ABCB1", auc: 0.946, sd: 0.006, pair: "a drug that blocks ABCB1 above one that does not" },
    { id: "g2", name: "Blocks ABCG2", auc: 0.761, sd: 0.011, pair: "a drug that blocks ABCG2 above one that does not" },
  ],
};

export const projects = [
  {
    id: "studify",
    title: "Studify",
    line: "A study assistant that answers from your own notes.",
    note: "Nearly twice as fast now!",
    points: [
      "Reads text, PDFs, diagrams and handwritten notes, with 83.84% answer accuracy.",
      "Dense retrieval with cross-encoder re-ranking lifts long-form accuracy to 88.64%.",
      "Cache-aware retrieval and adaptive query routing nearly halve the wait.",
    ],
    tags: ["Python", "FastAPI", "LangChain", "React"],
    github: "https://github.com/vighnesh2005/RAG_study_helper_ai",
  },
  {
    id: "gathr",
    title: "Gathr",
    line: "Local commerce for shoppers, shopkeepers and delivery.",
    note: "I led this team of 4.",
    points: [
      "Led a team of 4, from database schema to API contracts.",
      "20+ REST APIs for inventory, nearby discovery and the full order lifecycle.",
      "Role-based access, and deliveries confirmed by one-time password.",
    ],
    tags: ["Next.js", "Node.js", "Express", "Supabase"],
    images: ["/gather-1.png", "/gather-3.png", "/gather-4.png", "/gather-2.png"],
  },
  {
    id: "codebuddy",
    title: "CodeBuddy",
    line: "A place to practise algorithms and compete live.",
    note: "This one is live, try it!",
    points: [
      "Runs code in 5+ languages through stateless, sandboxed execution.",
      "Live contests, rankings and community discussions.",
      "Redis caching across 100+ submissions.",
    ],
    tags: ["Next.js", "Express", "MongoDB", "Redis", "Judge0"],
    images: ["/codebuddy-3.png", "/codebuddy-2.png", "/codebuddy.png", "/codebuddy-4.png"],
    link: "https://codebuddy-1wcn.vercel.app/",
    github: "https://github.com/vighnesh2005/Codebuddy",
  },
  {
    id: "ofms",
    title: "Online File Manager",
    line: "A personal drive that can also run your code.",
    note: "Yes, it really runs code.",
    points: [
      "Nested folders, bulk actions and a system-wide recycle bin.",
      "Sharing through links that expire, plus storage insights.",
      "In-browser code runner for 5+ languages and an AI file summarizer.",
    ],
    tags: ["Next.js", "FastAPI", "SQLite", "Gemini"],
    images: ["/ofms-1.png", "/ofms-4.png", "/ofms-2.png", "/ofms-3.png"],
    github: "https://github.com/vighnesh2005/Online-file-management-system",
  },
];
