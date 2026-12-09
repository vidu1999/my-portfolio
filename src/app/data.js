/*
Websites:

- https://github.com/pmndrs/gltfjsx (GLTF JSX for 3D Models)
- https://lucide.dev/icons/ (Lucide Icons)
- https://github.com/anuraghazra/github-readme-stats (Github Readme Stats)
- https://skillicons.dev (Skill Icons to show skills)
- https://github-readme-streak-stats.herokuapp.com (Github Readme Streak Stats)

:root {
  --background: 27 27 27;
  --foreground: 225 225 225;
  --muted: 115 115 115;
  --accent: 254 254 91; #FEFE5B
}

*/

import { projectImage } from '@/app/lib/publicAsset';

export const projectsData = [
  {
    id: 12,
    preview: { kind: 'iframe', url: 'https://quickbite-2ao.pages.dev/', label: 'QuickBite live app' },
    title: "QuickBite",
    subtitle: "Food Delivery Platform",
    description: "Customer, shop, rider, and admin apps with shared orders and live GPS delivery tracking.",
    tech: "Web / Android",
    badge: "LIVE",
    badgeColor: "from-orange-500 to-amber-500",
    borderColor: "from-orange-500 via-amber-400 to-orange-500",
    glowColor: "rgba(249,115,22,0.6)",
    techIcon: "✦",
    image: projectImage("quickbite.webp"),
    link: "https://quickbite-2ao.pages.dev/",
    featured: true,
  },
  {
    id: 1,
    repo: 'https://github.com/vidu1999/atduinocar',
    title: "Arduino Car",
    subtitle: "Arduino UNO Board Project",
    description: "make arduino car use uno board",
    tech: "Arduino / C++",
    badge: "IOT",
    badgeColor: "from-yellow-400 to-orange-500",
    borderColor: "from-purple-600 via-blue-500 to-purple-600",
    glowColor: "rgba(139,92,246,0.6)",
    techIcon: "▶",
    date: "2022-08-15",
    image: projectImage("arduino.webp"),
    link: "https://github.com/vidu1999/atduinocar",
  },
  {
    id: 2,
    repo: 'https://github.com/vidu1999/cricketgame',
    preview: { kind: 'game', path: 'games/cricket/index.html', label: 'Cricket Game' },
    title: "Cricket Game",
    subtitle: "2D Python Game",
    description: "make 2D cricket game using python",
    tech: "Python / Pygame",
    badge: "GAME",
    badgeColor: "from-red-500 to-pink-600",
    borderColor: "from-pink-600 via-purple-500 to-pink-600",
    glowColor: "rgba(236,72,153,0.6)",
    techIcon: "▶",
    date: "2023-07-10",
    image: projectImage("cricket.webp"),
    link: "https://github.com/vidu1999/cricketgame",
  },
  {
    id: 3,
    repo: 'https://github.com/vidu1999/smartcalvulater',
    title: "Advance Calculator",
    subtitle: "Text Capture Calculator",
    description: "make text capture calculater using python",
    tech: "Python / OpenCV",
    badge: "AI",
    badgeColor: "from-blue-500 to-indigo-600",
    borderColor: "from-indigo-600 via-purple-500 to-indigo-600",
    glowColor: "rgba(99,102,241,0.6)",
    techIcon: "✦",
    date: "2022-09-10",
    image: projectImage("smartcal.webp"),
    link: "https://github.com/vidu1999/smartcalvulater",
  },
  {
    id: 4,
    repo: 'https://github.com/vidu1999/portfolio',
    preview: { kind: 'iframe', url: 'https://vidu1999.github.io/portfolio/', label: 'Portfolio site' },
    title: "Portfolio",
    subtitle: "Portfolio Website",
    description: "Make Portfolio using Html Css and JavaScript",
    tech: "HTML / CSS / JS",
    badge: null,
    badgeColor: "",
    borderColor: "from-cyan-500 via-blue-400 to-cyan-500",
    glowColor: "rgba(6,182,212,0.6)",
    techIcon: "+",
    date: "2022-05-30",
    image: projectImage("port.webp"),
    link: "https://github.com/vidu1999/portfolio",
  },
  {
    id: 5,
    repo: 'https://github.com/vidu1999/sstudent_attendence_system',
    title: "Student Attendance System",
    subtitle: "Attendance Tracking System",
    description: "make attendence system using python php and Sql",
    tech: "Python / PHP / SQL",
    badge: "BACKEND",
    badgeColor: "from-green-500 to-emerald-600",
    borderColor: "from-emerald-600 via-green-500 to-emerald-600",
    glowColor: "rgba(16,185,129,0.6)",
    techIcon: "✦",
    date: "2022-07-12",
    image: projectImage("attendence.webp"),
    link: "https://github.com/vidu1999/sstudent_attendence_system",
  },
  {
    id: 6,
    repo: 'https://github.com/vidu1999/muliplayergame',
    title: "Multiplayer Game",
    subtitle: "Python Multiplayer Game",
    description: "make multiplayer game using python",
    tech: "Python / Pygame",
    badge: "GAME",
    badgeColor: "from-red-500 to-pink-600",
    borderColor: "from-pink-600 via-purple-500 to-pink-600",
    glowColor: "rgba(236,72,153,0.6)",
    techIcon: "▶",
    date: "2022-10-01",
    image: projectImage("multi.webp"),
    link: "https://github.com/vidu1999/muliplayergame",
  },
  {
    id: 7,
    title: "Education App",
    subtitle: "Python Learning App",
    description: "make python learn App using flutter",
    tech: "Flutter / Dart",
    badge: "MOBILE",
    badgeColor: "from-blue-500 to-cyan-500",
    borderColor: "from-cyan-500 via-blue-400 to-cyan-500",
    glowColor: "rgba(6,182,212,0.6)",
    techIcon: "✦",
    date: "2022-04-18",
    image: projectImage("learnapp.webp"),
    link: "#",
  },
  {
    id: 8,
    repo: 'https://github.com/vidu1999/my-portfolio',
    title: "Advance Portfolio",
    subtitle: "3D Interactive Portfolio",
    description: "make portfolio using next.js three.js and talwincss",
    tech: "Next.js / Three.js / Tailwind",
    badge: "3D",
    badgeColor: "from-yellow-400 to-orange-500",
    borderColor: "from-purple-600 via-blue-500 to-purple-600",
    glowColor: "rgba(139,92,246,0.6)",
    techIcon: "▶",
    date: "2024-04-06",
    image: projectImage("3dportfolio.webp"),
    link: "#",
    featured: true,
  },
  {
    id: 9,
    repo: 'https://github.com/vidu1999/dumb_language_identification_system',
    title: "Language Identification System",
    subtitle: "ML-Based Language Detection",
    description: "make Dumb language Identyfication System using python ML",
    tech: "Python / ML / TensorFlow",
    badge: "ML",
    badgeColor: "from-purple-500 to-pink-600",
    borderColor: "from-purple-600 via-pink-500 to-purple-600",
    glowColor: "rgba(168,85,247,0.6)",
    techIcon: "✦",
    date: "2024-11-22",
    image: projectImage("sign.webp"),
    link: "https://github.com/vidu1999/dumb_language_identification_system",
  },
  {
    id: 10,
    title: "E-Commerce Site",
    subtitle: "House Rental Platform",
    description: "For find rental house using react.js and talwincss",
    tech: "React.js / Tailwind",
    badge: "WEB",
    badgeColor: "from-blue-500 to-indigo-600",
    borderColor: "from-indigo-600 via-purple-500 to-indigo-600",
    glowColor: "rgba(99,102,241,0.6)",
    techIcon: "✦",
    date: "2024-08-14",
    image: projectImage("rental.webp"),
    link: "#",
  },
  {
    id: 11,
    title: "Maintenance App",
    subtitle: "Company Maintenance System",
    description: "Create a Maintanance App for Company in my Intern period",
    tech: "React / Node.js",
    badge: "INTERN",
    badgeColor: "from-teal-500 to-cyan-600",
    borderColor: "from-cyan-500 via-teal-400 to-cyan-500",
    glowColor: "rgba(20,184,166,0.6)",
    techIcon: "✦",
    date: "2025-05-04",
    image: projectImage("maintaince.webp"),
    link: "#",
  },
  {
    id: 13,
    title: "Snake Game",
    subtitle: "Classic Arcade Game",
    description: "Classic snake game built in Python with Pygame. Playable in the browser.",
    tech: "Python / Pygame",
    badge: "GAME",
    badgeColor: "from-red-500 to-pink-600",
    borderColor: "from-pink-600 via-purple-500 to-pink-600",
    glowColor: "rgba(236,72,153,0.6)",
    techIcon: "▶",
    date: "2023-02-11",
    image: projectImage("snake.webp"),
    link: "https://github.com/vidu1999/snakegame",
    repo: "https://github.com/vidu1999/snakegame",
    preview: { kind: 'game', path: 'games/snake/index.html', label: 'Snake Game' },
  },
];
export const testimonials = [
  {
    name: "Rashmi Bhagya",
    role: "Manager, Samadhi Sweet House",
    img: "rash.jpg",  // Replacing avatar with img
    rating: 5,
    text: "Delivers exceptional solutions in software development, specializing in front-end and full-stack development. His expertise in Python, JavaScript, React, and database management ensures efficient, high-quality results.",
    gradient: "from-indigo-500 to-purple-500",
    glow: "rgba(75,85,99,.4)",
  },
  {
    name: "Warsha Yohani",
    role: "Manager, Kavin Sweet House",
    img: "wassi.webp",  // Replacing avatar with img
    rating: 5,
    text: "From intuitive web applications to AI-driven solutions like sign language recognition, Warsha's technical skills, problem-solving ability, and attention to detail make her a valuable asset in any project.",
    gradient: "from-teal-500 to-blue-500",
    glow: "rgba(34,211,238,.4)",
  },
];
export const BtnList = [
  { label: "Home", link: "/", icon: "home", newTab: false },
  { label: "About", link: "/about", icon: "about", newTab: false },
  { label: "Projects", link: "/projects", icon: "projects", newTab: false },
  { label: "Contact", link: "/contact", icon: "contact", newTab: false },
  {
    label: "Github",
    link: "https://www.github.com/Vidu1999",
    icon: "github",
    newTab: true,
  },
  {
    label: "LinkedIn",
    link: "https://www.linkedin.com/in/vidura-kavinda-a76b34204/",
    icon: "linkedin",
    newTab: true,
  },
  {
    label: "X",
    link: "https://www.x.com/Vidura1999",
    icon: "twitter",
    newTab: true,
  },
  {
    label: "Resume",
    link: "/resume",
    icon: "resume",
    newTab: false,
  },
  { label: "AR", link: "/ar", icon: "ar", newTab: false },
  { label: "VR", link: "/vr", icon: "vr", newTab: false },
];

export const ImgList=[
  {id: 1,
    name: "one.png",
  },
  {
    id: 2,
    name: "two.png",
  },
  {
    id: 3,
    name: "three.png",
  },
  {
    id: 4,
    name: "four.png",
  }
]

// ── AR / VR experience content ────────────────────────────────────────────
// Sourced from the existing portfolio content above and from the About /
// Contact pages. The AR and VR experiences must never show invented data —
// everything they render comes from these exports or projectsData.

export const profileIntro = {
  name: "VIDURA KAVINDA",
  role: "Full Stack Developer",
  headline: "Full Stack Developer with 6+ years of experience.",
  bio: "I specialize in creating scalable, secure web applications using modern technologies — from pixel-perfect UIs to robust backend architectures.",
  aboutShort: "I design sleek product interfaces, 3D web experiences, and polished interactive systems.",
};

export const skillTags = ["React", "Next.js", "Node.js", "TypeScript", "MongoDB", "Docker", "AWS"];

// Mirrors the About page's language ring (repo counts + colors; percentages
// are derived the same way the ring card derives them).
export const languageRingData = [
  { name: "Python", count: 7, color: "#3572A5" },
  { name: "JavaScript", count: 6, color: "#f1e05a" },
  { name: "CSS", count: 1, color: "#563d7c" },
  { name: "C++", count: 1, color: "#f34b7d" },
];

export const contactInfo = {
  email: "vidurakavindadev@gmail.com",
  phone: "+94 71 178 9229",
  phoneHref: "tel:+94711789229",
  github: "https://www.github.com/Vidu1999",
  linkedin: "https://www.linkedin.com/in/vidura-kavinda-a76b34204/",
  x: "https://www.x.com/Vidura1999",
  cvFile: "resume.pdf",
};


