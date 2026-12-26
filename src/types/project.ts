export interface ProjectLinks {
  googlePlay?: string;
  appStore?: string;
  website?: string;
  video?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  platform: string;
  summary: string;
  highlights: string[];
  image: string;
  links: ProjectLinks;
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  items: string[];
}
