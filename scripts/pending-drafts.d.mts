export interface PreviewPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  featured_image_url?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];
  reading_time?: number;
}
export function isPreviewBuild(env?: Record<string, string | undefined>): boolean;
export function pendingDrafts(dir?: string): Record<string, unknown>[];
export function toPreviewPost(p: Record<string, unknown>, now?: Date): PreviewPost;
export function mergeDrafts<T extends { slug: string }>(rows: T[], drafts: T[]): T[];
export function previewPosts(env?: Record<string, string | undefined>, dir?: string): PreviewPost[];
