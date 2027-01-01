export interface Post {
  id: string;
  userId?: string;
  author: string;
  title: string;
  body: string;
  subject: string;
  subjectId?: string | null;
  attachment?: string;
  votes: number;
  comments: Comment[];
  createdAt?: string;
}

export interface Comment {
  id: string;
  userId: string;
  author: string;
  content: string;
  attachmentPath?: string;
  attachmentName?: string;
}

export type Vote = -1 | 0 | 1;
