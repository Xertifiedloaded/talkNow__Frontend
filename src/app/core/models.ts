export interface ApiUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: 'member' | 'admin' | string;
  status?: string;
  avatarUrl?: string | null;
  provider?: string;
  [key: string]: unknown;
}

export interface AuthResponse {
  user: ApiUser;
  accessToken: string;
}

export interface ApiPost {
  _id?: string;
  id?: string;
  title?: string;
  content?: string;
  body?: string;
  excerpt?: string;
  category?: string;
  author?: ApiUser | string;
  authorName?: string;
  authorId?: string;
  commentCount?: number;
  commentsCount?: number;
  reactionCount?: number;
  reactions?: unknown[] | Record<string, unknown>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  status?: string;
  images?: string[];
  [key: string]: unknown;
}

export interface ApiComment {
  _id?: string;
  id?: string;
  postId?: string;
  content?: string;
  author?: ApiUser | string;
  authorName?: string;
  authorId?: string;
  createdAt?: string | Date;
  edited?: boolean;
  reactions?: unknown[] | Record<string, unknown>;
  [key: string]: unknown;
}

export interface Question {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  initials: string;
  when: string;
  answers: number;
  helpful: number;
  body?: string;
  raw?: ApiPost;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  provider: string;
  status: 'Active' | 'Suspended';
  role: 'Member' | 'Admin';
  initials: string;
}

export interface FeedResponse {
  posts: ApiPost[];
  page: number;
}
export interface PostResponse {
  post: ApiPost;
  comments: ApiComment[];
}


export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'member' | 'admin';
  status: 'active' | 'suspended';
  avatarUrl?: string | null;
  createdAt?: string;
}

export interface UserDirectoryResponse {
  success: boolean;
  users: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  summary: {
    totalUsers: number;
    members: number;
    admins: number;
    active: number;
    suspended: number;
  };
}
