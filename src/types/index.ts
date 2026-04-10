export interface Post {
  id: string;
  username: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface Comment {
  id: string;
  postId: string;
  userName: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface PostWithComments extends Post {
  comments: Comment[];
}

export interface CreatePostDTO {
  username: string;
  title: string;
  content: string;
}

export interface UpdatePostDTO {
  title?: string;
  content?: string;
}

export interface CreateCommentDTO {
  postId: string;
  userName: string;
  content: string;
}

export interface UpdateCommentDTO {
  content: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface CommentQueryParams extends PaginationParams {
  postId?: string;
}