import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { Post, PostWithComments, CreatePostDTO, UpdatePostDTO } from '../types';

export class PostModel {
  static async findAll(): Promise<Post[]> {
    const query = `
      SELECT 
        id, 
        username, 
        title, 
        content, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM posts 
      WHERE deleted_at IS NULL 
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id: string): Promise<Post | null> {
    const query = `
      SELECT 
        id, 
        username, 
        title, 
        content, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM posts 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async create(data: CreatePostDTO): Promise<Post> {
    const id = uuidv4();
    const query = `
      INSERT INTO posts (id, username, title, content) 
      VALUES ($1, $2, $3, $4) 
      RETURNING 
        id, 
        username, 
        title, 
        content, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
    `;
    
    const values = [id, data.username, data.title, data.content];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id: string, data: UpdatePostDTO): Promise<Post | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      values.push(data.title);
      paramIndex++;
    }

    if (data.content !== undefined) {
      updates.push(`content = $${paramIndex}`);
      values.push(data.content);
      paramIndex++;
    }

    if (updates.length === 0) {
      return null;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE posts 
      SET ${updates.join(', ')} 
      WHERE id = $${paramIndex} AND deleted_at IS NULL 
      RETURNING 
        id, 
        username, 
        title, 
        content, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async softDelete(id: string): Promise<boolean> {
    const query = `
      UPDATE posts 
      SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rowCount && result.rowCount > 0) {
      await pool.query(
        'UPDATE comments SET deleted_at = CURRENT_TIMESTAMP WHERE post_id = $1 AND deleted_at IS NULL',
        [id]
      );
      return true;
    }
    
    return false;
  }

  static async findByIdWithComments(id: string): Promise<PostWithComments | null> {
    const postQuery = `
      SELECT 
        id, 
        username, 
        title, 
        content, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM posts 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const postResult = await pool.query(postQuery, [id]);
    const post = postResult.rows[0];

    if (!post) return null;
    const commentsQuery = `
      SELECT 
        id, 
        post_id as "postId",
        user_name as "userName",
        content,
        created_at as "createdAt",
        updated_at as "updatedAt",
        deleted_at as "deletedAt"
      FROM comments 
      WHERE post_id = $1 AND deleted_at IS NULL
      ORDER BY created_at ASC
    `;
    
    const commentsResult = await pool.query(commentsQuery, [id]);
    
    return {
      ...post,
      comments: commentsResult.rows
    };
  }

  static async exists(id: string): Promise<boolean> {
    const query = `
      SELECT id FROM posts 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const result = await pool.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}