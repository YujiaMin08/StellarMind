export interface NodeData {
  id: string;
  label: string;
  labelZh: string;
  type: string;
  description: string;
  descriptionZh: string;
  expanded?: boolean;
  x?: number;
  y?: number;
}

export interface LinkData {
  source: string | NodeData;
  target: string | NodeData;
  relation?: string;
}

export interface SupernovaContent {
  title: string;
  subtitle: string;
  content: string;
  mediaType: MediaType;
  mediaUrl?: string;
  loading?: boolean;
}

export enum GalaxyMode {
  WORD = 'word',
  KNOWLEDGE = 'knowledge',
  LIBERAL_ARTS = 'liberal_arts', // Updated to match backend
}

export enum LanguageMode {
  DUAL = 'Dual',
  NATIVE = 'Native',
  IMMERSION = 'Immersion'
}

export enum MediaType {
  STORY = 'story',
  VIDEO = 'video',
  IMAGE = 'image'
}
