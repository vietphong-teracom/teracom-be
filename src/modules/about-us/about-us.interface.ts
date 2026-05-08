export interface AboutSectionItem {
  id?: string;
  group?: string;
  icon?: string;

  // who-we-are sub-sections (type: mission | vision)
  type?: 'mission' | 'vision';
  heading?: string;
  image?: string;
  points?: string[];

  // values items
  title?: string;
  description?: string;

  // corporate-locations stats
  number?: string;
  label?: string;
}

export interface AboutSectionImage {
  id?: string;
  url: string;
  order: number;
}
