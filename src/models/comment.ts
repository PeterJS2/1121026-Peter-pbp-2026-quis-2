import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { Comment, CreateCommentDTO, UpdateCommentDTO } from '../types';

export class CommentModel {
  static async findAll(postId?: string): Promise<Comment[]> {
    let query = `
      SELECT 
        id, 
        post_id as "postId",
        user_name as "userName",
        content,
        created_at as "createdAt",
        updated_at as "updatedAt",
        deleted_at as "deletedAt"
      FROM comments 
      WHERE deleted_at IS NULL
    `;
    
    const values: any[] = [];

    if (postId) {
      query += ` AND post_id = $1`;
      values.push(postId);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findById(id: string): Promise<Comment | null> {
    const query = `
      SELECT 
        id, 
        post_id as "postId",
        user_name as "userName",
        content,
        created_at as "createdAt",
        updated_at as "updatedAt",
        deleted_at as "deletedAt"
      FROM comments 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async create(data: CreateCommentDTO): Promise<Comment> {
    const id = uuidv4();
    const query = `
      INSERT INTO comments (id, post_id, user_name, content) 
      VALUES ($1, $2, $3, $4) 
      RETURNING 
        id, 
        post_id as "postId",
        user_name as "userName",
        content,
        created_at as "createdAt",
        updated_at as "updatedAt",
        deleted_at as "deletedAt"
    `;
    
    const values = [id, data.postId, data.userName, data.content];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id: string, data: UpdateCommentDTO): Promise<Comment | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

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
      UPDATE comments 
      SET ${updates.join(', ')} 
      WHERE id = $${paramIndex} AND deleted_at IS NULL 
      RETURNING 
        id, 
        post_id as "postId",
        user_name as "userName",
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
      UPDATE comments 
      SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id
    `;
    
    const result = await pool.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }

  static async checkPostExists(postId: string): Promise<boolean> {
    const query = `
      SELECT id FROM posts 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const result = await pool.query(query, [postId]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}