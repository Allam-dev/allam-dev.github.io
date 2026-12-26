import type { SkillGroup } from '../types/project';

export const profile = {
  brand: 'allam',
  brandSuffix: '.dev',
  name: 'Abdulrahman Allam',
  role: 'Full-Stack & Flutter Engineer',
  location: 'Cairo, Egypt',
  email: 'abdelrhmnallam@gmail.com',
  phoneDisplay: '+20 102 826 4418',
  whatsappUrl: 'https://wa.me/201028264418',
  linkedinUrl: 'https://www.linkedin.com/in/allam-dev',
  githubUrl: 'https://github.com/allam-dev',
  siteUrl: 'https://allam-dev.github.io',
  portrait: '/images/profile.webp',
  hook: 'AI-accelerated delivery, backed by real architecture, security, and production experience.',
  bio: 'I design and ship end-to-end web platforms and cross-platform mobile apps—from clean APIs and secure databases to fast, reliable Flutter, React, and Next.js interfaces.',
  metaLine: '8 live products shipped across iOS, Android & Web',
  formEndpoint: 'https://formsubmit.co/ajax/abdelrhmnallam@gmail.com',
} as const;

export const skillGroups: SkillGroup[] = [
  {
    id: 'mobile',
    title: 'Flutter & Mobile',
    description: 'Cross-platform iOS and Android apps built for smooth performance, offline reliability, and maintainable state.',
    items: [
      'Flutter',
      'Dart',
      'Clean Architecture',
      'BLoC / Riverpod',
      'Offline-First',
      'Platform Channels',
      'BLE / IoT',
    ],
  },
  {
    id: 'frontend',
    title: 'Web Frontend',
    description: 'Fast, responsive, and accessible web interfaces engineered with clean component structure and strong SEO.',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'Vite',
      'Responsive UI',
      'Accessibility',
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Data',
    description: 'Secure APIs, relational schemas, row-level security, and real-time synchronization designed for production load.',
    items: [
      'Node.js',
      'Express',
      'REST APIs',
      'Supabase',
      'PostgreSQL',
      'Firebase',
      'WebSockets',
      'Auth & RLS',
    ],
  },
  {
    id: 'devops',
    title: 'DevOps & Engineering',
    description: 'Automated delivery pipelines and AI-assisted workflows paired with disciplined code review and system design.',
    items: [
      'Docker',
      'Linux',
      'Git',
      'CI/CD',
      'GitHub Actions',
      'AI-Assisted Workflow',
      'Security First',
    ],
  },
];
