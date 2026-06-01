export type Course = {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  category: string;
};

export const COURSES: Course[] = [
  {
    id: "agentic-ai-automations",
    name: "Agentic AI & Automations",
    description: "Learn to build autonomous AI agents and automate complex workflows.",
    duration: "3 months",
    price: 45000,
    category: "Advanced",
  },
  {
    id: "ai-digital-marketing",
    name: "AI Digital Marketing",
    description: "Master AI tools for marketing, content generation, and strategy.",
    duration: "2 months",
    price: 25000,
    category: "Beginner",
  },
  {
    id: "full-stack-ai-engineer",
    name: "Full Stack AI Engineer",
    description: "End-to-end full stack development integrated with AI capabilities.",
    duration: "6 months",
    price: 85000,
    category: "Advanced",
  },
  {
    id: "ai-data-analyst",
    name: "AI Data Analyst",
    description: "Leverage AI to analyze, visualize, and interpret complex data.",
    duration: "3 months",
    price: 40000,
    category: "Intermediate",
  },
  {
    id: "ai-data-science",
    name: "AI Data Science",
    description: "Deep dive into machine learning, deep learning, and data science.",
    duration: "6 months",
    price: 75000,
    category: "Advanced",
  },
  {
    id: "ai-power-user",
    name: "AI Power User",
    description: "Become a power user of ChatGPT, Midjourney, and other top AI tools.",
    duration: "1 month",
    price: 15000,
    category: "Beginner",
  },
  {
    id: "full-stack-development",
    name: "Full Stack Development",
    description: "Learn modern web development from frontend to backend.",
    duration: "6 months",
    price: 60000,
    category: "Intermediate",
  },
];
