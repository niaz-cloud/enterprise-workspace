import type { BlogStatus } from "@/generated/prisma/client";
import type { Block } from "@/features/blog/lib/blocks";

export type { BlogStatus };

export type AuthorModel = {
  id: string;
  name: string;
  slug: string;
  position: string | null;
  bio: string | null;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  photoMediaId: string | null;
  photoUrl: string | null;
  postCount?: number;
};

export type CategoryModel = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
};

export type TagModel = {
  id: string;
  name: string;
  slug: string;
  postCount?: number;
};

export type BlogSeoModel = {
  title: string | null;
  description: string | null;
  keywords: string[];
  canonical: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  twitterCard: string | null;
  robots: string | null;
};

export type PostAuthorRef = {
  id: string;
  name: string;
  slug: string;
  position: string | null;
  photoUrl: string | null;
} | null;

/** Admin list row. */
export type PostListItem = {
  id: string;
  title: string;
  slug: string;
  status: BlogStatus;
  isFeatured: boolean;
  publishedAt: Date | null;
  readingTime: number;
  author: PostAuthorRef;
  categories: { id: string; name: string; slug: string }[];
  viewCount: number;
  updatedAt: Date;
};

/** Full post for the admin editor. */
export type PostModel = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: Block[];
  featuredImageId: string | null;
  featuredImageUrl: string | null;
  status: BlogStatus;
  publishedAt: Date | null;
  readingTime: number;
  isFeatured: boolean;
  authorId: string | null;
  categoryIds: string[];
  tagIds: string[];
  seo: BlogSeoModel | null;
  createdAt: Date;
  updatedAt: Date;
};

/** Public list card. */
export type PublicPostSummary = {
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImageUrl: string | null;
  readingTime: number;
  publishedAt: Date | null;
  isFeatured: boolean;
  author: PostAuthorRef;
  categories: { name: string; slug: string }[];
};

/** Public article detail. */
export type PublicPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: Block[];
  featuredImageUrl: string | null;
  readingTime: number;
  publishedAt: Date | null;
  author: (PostAuthorRef & object) | null;
  authorBio: string | null;
  authorLinks: { linkedin: string | null; github: string | null; email: string | null } | null;
  categories: { name: string; slug: string }[];
  tags: { name: string; slug: string }[];
  seo: BlogSeoModel | null;
};
