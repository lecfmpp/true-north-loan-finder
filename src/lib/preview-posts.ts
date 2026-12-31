import type { SsrBlogPost } from "@/lib/ssr-data";

/** Replaced at build time by vite.config.ts; always [] in production. */
declare const __PREVIEW_POSTS__: SsrBlogPost[];

/** Posts awaiting approval, shown only on pull request previews. */
export const previewPosts: SsrBlogPost[] = __PREVIEW_POSTS__;
