export interface StatItem {
  value: string;
  label: string;
}

export interface SiteConfig {
  companyName: string;
  tagline: string;
  availabilityText: string;
  availableForWork: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  aboutHeadline: string;
  aboutBio: string;
  founderName: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  seoTitle: string;
  seoDescription: string;
  stats: StatItem[];
  updatedAt: string;
  updatedBy?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  deliverables: string[];
  startingPrice: string;
  timeline: string;
  iconKey: string;
  sortOrder: number;
  published: boolean;
  updatedAt: string;
  ownerId?: string;
}

export type ProjectCategory =
  | "Web Development"
  | "Mobile App"
  | "AI Agentic Workflow"
  | "Automation"
  | "Custom Systems";

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  clientName: string;
  year: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  metrics: string[];
  techStack: string[];
  coverImageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
  ownerId?: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  projectTitle: string;
  rating: number;
  sortOrder: number;
  published: boolean;
  updatedAt: string;
  ownerId?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  published: boolean;
  updatedAt: string;
  ownerId?: string;
}

export type InquiryStatus = "new" | "in_review" | "replied" | "archived";

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  company: string;
  serviceInterest: string;
  budgetRange: string;
  timeline: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteBundle {
  config: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}
