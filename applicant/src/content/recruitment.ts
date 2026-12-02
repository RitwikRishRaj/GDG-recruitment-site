// Every piece of editable copy, every date and every domain lives here. Components only read it.

export const deadline = {
  // The form closes at this instant (client countdown + server check both read it).
  timestamp: "2026-12-11T23:59:59.999+05:30",
  label: "11 December 2026 · 11:59 PM IST",
  short: "11 Dec, 11:59 PM IST",
};

export const hero = {
  overline: "GDG on Campus · KIIT · Core team",
  title: "Core Team Recruitment",
  year: "2026",
  tagline: ["LEARN.", "BUILD.", "LEAD."],
  lead: [
    "GDG On Campus KIIT is a student-led developer community focused on technology, innovation, and collaborative learning. Through workshops, hackathons, speaker sessions, and community initiatives, we aim to create opportunities for students to learn, build, and grow together.",
    "The recruitment process will involve application screening, interviews, and a probation period for selected candidates. Further details regarding the selection process, probation, and implementation will be communicated during recruitment.",
    "We welcome students who are passionate about learning, collaboration, and contributing to the community. Whether you bring existing skills or a willingness to learn, we encourage you to apply and be a part of GDG KIIT.",
    "Join us in building, learning, and growing together!",
  ],
  notice: "Choose a first domain and, if you like, a second one.",
};

// TODO: replace with the real contact link before launch.
export const contact = {
  heading: "Questions? Message us.",
  body: "Reach the GDG on Campus KIIT organisers and we’ll get back to you.",
  label: "Contact us",
  href: "mailto:replace-me@example.com",
};

// si = simple-icons slug; devicon = file in public/logos (devicon 2.18 for brands simple-icons dropped; capcut.svg from Wikimedia Commons File:Capcut-icon.svg);
// neither = shown as a text chip.
export type Tool = { name: string; si?: string; devicon?: string };

export type Domain = {
  id: string;
  name: string;
  logos: Tool[];
  jargon: string[];
  description: string;
  youllDo: string[];
  skills: string[];
  lead: string;
};

// Home page folders (Frosted Folder Lookbook covers, side by side); domain ids must each appear exactly once
// (checked in application.test.ts). A folder holds at most 4 domains. tint = site colour token name.
export const folders: { id: string; title: string; subtitle: string; footer: string; wordmark: string; tint: "blue" | "green" | "yellow" | "red"; domains: string[] }[] = [
  { id: "development", title: "Development", subtitle: "Build what people use", footer: "Core team 2026", wordmark: "DEV", tint: "blue", domains: ["webdev", "android", "flutter"] },
  { id: "core-tech", title: "Core Tech", subtitle: "Infrastructure, AI, security and systems", footer: "Core team 2026", wordmark: "CORE", tint: "green", domains: ["cloud", "aiml", "cybersecurity", "systems"] },
  { id: "creative-growth", title: "Creative & Growth", subtitle: "Tell the story, grow the chapter", footer: "Core team 2026", wordmark: "CRAFT", tint: "yellow", domains: ["content", "growth", "design", "broadcasting"] },
];

const TBA = "To be announced";

// Keep in alphabetical order; card colours cycle blue → red → yellow → green by position.
export const domains: Domain[] = [
  {
    id: "android",
    name: "Android Development",
    description: "Go native with Kotlin and Jetpack Compose and help others do the same.",
    youllDo: ["Run Android study jams", "Build and publish native apps"],
    skills: ["Kotlin or Java", "Jetpack Compose basics", "Android Studio"],
    logos: [{ name: "Kotlin", si: "kotlin" }, { name: "Java", devicon: "java" }, { name: "Jetpack Compose", si: "jetpackcompose" }, { name: "Android Studio", si: "androidstudio" }, { name: "Gradle", si: "gradle" }, { name: "Firebase", si: "firebase" }],
    jargon: ["MVVM", "ViewModel", "coroutines", "activities", "Play Store"],
    lead: TBA,
  },
  {
    id: "broadcasting",
    name: "Broadcasting",
    description: "Shoot and cut the videos that show what the chapter does.",
    youllDo: ["Film events, talks and behind-the-scenes", "Edit reels, recaps and promos"],
    skills: ["A camera or phone you know well", "Premiere Pro, DaVinci or CapCut", "An eye for pacing"],
    logos: [{ name: "Adobe Premiere Pro", devicon: "premierepro" }, { name: "DaVinci Resolve", si: "davinciresolve" }, { name: "Adobe After Effects", devicon: "aftereffects" }, { name: "CapCut", devicon: "capcut" }, { name: "OBS Studio", si: "obsstudio" }],
    jargon: ["B-roll", "colour grading", "reels", "storyboards", "frame rates"],
    lead: TBA,
  },
  {
    id: "cloud",
    name: "Cloud Computing",
    description: "Run Google Cloud study jams and help students get hands-on with real infrastructure.",
    youllDo: ["Mentor Cloud Study Jam participants", "Build and deploy club projects on GCP"],
    skills: ["Linux basics", "Any programming language", "Curiosity about GCP"],
    logos: [{ name: "Google Cloud", si: "googlecloud" }, { name: "Docker", si: "docker" }, { name: "Kubernetes", si: "kubernetes" }, { name: "Terraform", si: "terraform" }, { name: "Linux", si: "linux" }, { name: "Firebase", si: "firebase" }],
    jargon: ["IAM", "VPC", "serverless", "containers", "CI/CD", "Compute Engine"],
    lead: TBA,
  },
  {
    id: "content",
    name: "Content Writing",
    description: "Write the posts, scripts and announcements that get people to show up.",
    youllDo: ["Write social posts and event copy", "Script reels and recap blogs"],
    skills: ["Clear writing", "Social media sense", "Meeting deadlines"],
    logos: [{ name: "Notion", si: "notion" }, { name: "Google Docs", si: "googledocs" }, { name: "Medium", si: "medium" }, { name: "Grammarly", si: "grammarly" }, { name: "Canva", devicon: "canva" }],
    jargon: ["copywriting", "hooks", "scripts", "captions", "blogs", "SEO"],
    lead: TBA,
  },
  {
    id: "cybersecurity",
    name: "Cybersecurity",
    description: "Learn how systems break and help others defend them.",
    youllDo: ["Run security workshops and CTFs", "Review the security of club projects"],
    skills: ["Networking basics", "Linux", "Python or Bash"],
    logos: [{ name: "Kali Linux", si: "kalilinux" }, { name: "Wireshark", si: "wireshark" }, { name: "Burp Suite", si: "burpsuite" }, { name: "Metasploit", si: "metasploit" }, { name: "Python", si: "python" }, { name: "GNU Bash", si: "gnubash" }],
    jargon: ["CTF", "OWASP Top 10", "XSS", "SQLi", "recon", "pentesting"],
    lead: TBA,
  },
  {
    id: "flutter",
    name: "Flutter Development",
    description: "Design and build cross-platform apps with Flutter and Dart.",
    youllDo: ["Build cross-platform apps for the community", "Lead Flutter workshops"],
    skills: ["Flutter / Dart", "UI basics", "Git"],
    logos: [{ name: "Flutter", si: "flutter" }, { name: "Dart", si: "dart" }, { name: "Firebase", si: "firebase" }, { name: "Android", si: "android" }, { name: "Apple", si: "apple" }],
    jargon: ["widgets", "hot reload", "state management", "cross-platform", "pub.dev"],
    lead: TBA,
  },
  {
    id: "design",
    name: "Graphic Design",
    description: "Own the look of every event, post and product the chapter puts out.",
    youllDo: ["Design event creatives and merch", "Do UI/UX for club products"],
    skills: ["Figma", "Typography and layout", "A portfolio, however small"],
    logos: [{ name: "Figma", si: "figma" }, { name: "Adobe Illustrator", devicon: "illustrator" }, { name: "Adobe Photoshop", devicon: "photoshop" }, { name: "Canva", devicon: "canva" }, { name: "Blender", si: "blender" }],
    jargon: ["typography", "branding", "layouts", "UI/UX", "merch"],
    lead: TBA,
  },
  {
    id: "growth",
    name: "Growth",
    description: "Bring in sponsors and participants, and keep the community growing.",
    youllDo: ["Pitch and manage sponsors and partners", "Plan and run campaigns that promote events"],
    skills: ["Communication", "Organising people", "Initiative"],
    logos: [{ name: "Instagram", si: "instagram" }, { name: "LinkedIn", devicon: "linkedin" }, { name: "Google Analytics", si: "googleanalytics" }, { name: "Canva", devicon: "canva" }, { name: "Gmail", si: "gmail" }],
    jargon: ["outreach", "partnerships", "campaigns", "funnels", "reach"],
    lead: TBA,
  },
  {
    id: "aiml",
    name: "Machine Learning / AI",
    description: "Explore models, Gemini APIs and applied ML, then turn it into sessions and projects.",
    youllDo: ["Run ML and Gemini workshops", "Build applied AI projects"],
    skills: ["Python", "NumPy / pandas", "Basic ML concepts"],
    logos: [{ name: "Python", si: "python" }, { name: "TensorFlow", si: "tensorflow" }, { name: "PyTorch", si: "pytorch" }, { name: "Jupyter", si: "jupyter" }, { name: "pandas", si: "pandas" }, { name: "NumPy", si: "numpy" }, { name: "scikit-learn", si: "scikitlearn" }, { name: "Google Gemini", si: "googlegemini" }],
    jargon: ["LLMs", "embeddings", "RAG", "fine-tuning", "prompts"],
    lead: TBA,
  },
  {
    id: "systems",
    name: "Systems",
    description: "Work close to the metal: operating systems, networking, compilers and performance.",
    youllDo: ["Run sessions on OS, networking and low-level programming", "Build tooling and infrastructure for club projects"],
    skills: ["C, C++, Rust or Go", "OS and computer architecture basics", "Git"],
    logos: [{ name: "C", si: "c" }, { name: "C++", si: "cplusplus" }, { name: "Rust", si: "rust" }, { name: "Go", si: "go" }, { name: "Linux", si: "linux" }, { name: "LLVM", si: "llvm" }],
    jargon: ["syscalls", "kernels", "memory", "compilers", "concurrency", "sockets"],
    lead: TBA,
  },
  {
    id: "webdev",
    name: "Web Development",
    description: "Build the sites and tools the chapter runs on, like the one you’re reading.",
    youllDo: ["Ship event and campaign sites", "Run web workshops and hackathon teams"],
    skills: ["HTML, CSS, JavaScript", "React or another framework", "Git"],
    logos: [{ name: "HTML5", si: "html5" }, { name: "CSS3", devicon: "css3" }, { name: "JavaScript", si: "javascript" }, { name: "TypeScript", si: "typescript" }, { name: "React", si: "react" }, { name: "Next.js", si: "nextdotjs" }, { name: "Node.js", si: "nodedotjs" }, { name: "Tailwind CSS", si: "tailwindcss" }],
    jargon: ["components", "SSR", "REST APIs", "responsive", "hooks", "deploys"],
    lead: TBA,
  },
];

export const results = {
  body: "Results will be announced on our social handles and communicated via email.",
};

export const important = [
  "Applications close on 11 December 2026 at 11:59 PM IST. Late entries are not accepted.",
  "Offline interviews are on 12–13 December.",
  "You can’t edit an application after submitting it, so check your answers first.",
];

export const faq = [
  {
    q: "Who can apply?",
    a: "Any KIIT student, from any year or branch.",
  },
  {
    q: "Can I apply for more than one domain?",
    a: "Yes. Pick a first choice and, optionally, a second one. We consider you for both.",
  },
  {
    q: "Do I need prior experience?",
    a: "No. Links to past work help, but curiosity and commitment count more. Tell us what you want to learn.",
  },
  {
    q: "I made a mistake in my application. What now?",
    a: "Applications can’t be edited after you submit. Contact us and we’ll sort it out.",
  },
  {
    q: "When will I hear back?",
    a: "Offline interviews are on 12–13 December. Results will be announced on our social handles and communicated via email.",
  },
];
