import { Request, Response } from 'express';
import { CommentModel } from '../models/Comment';
import { Validators } from '../utils/validators';
import { CreateCommentDTO, UpdateCommentDTO } from '../types';

export class CommentController {
  static async listAll(req: Request, res: Response): Promise<void> {
    try {
      const { postId } = req.query;

      if (postId) {
        if (typeof postId !== 'string' || !Validators.isValidUUID(postId)) {
          res.status(400).json({ error: 'Invalid postId UUID format' });
          return;
        }

        const postExists = await CommentModel.checkPostExists(postId);
        if (!postExists) {
          res.status(404).json({ error: 'Post not found' });
          return;
        }
      }

      const comments = await CommentModel.findAll(postId as string | undefined);
      res.status(200).json({ data: comments });
    } catch (error) {
      console.error('Error listing comments:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const validation = Validators.validateCreateComment(req.body);
      
      if (!validation.isValid) {
        res.status(400).json({ 
          error: 'Validation failed', 
          details: validation.errors 
        });
        return;
      }

      const { postId } = req.body;
      const postExists = await CommentModel.checkPostExists(postId);
      
      if (!postExists) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      const commentData: CreateCommentDTO = {
        postId: postId,
        userName: req.body.userName.trim(),
        content: req.body.content.trim()
      };

      const comment = await CommentModel.create(commentData);
      res.status(201).json({ data: comment });
    } catch (error) {
      console.error('Error creating comment:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async detail(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!Validators.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid UUID format' });
        return;
      }

      const comment = await CommentModel.findById(id);

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.status(200).json({ data: comment });
    } catch (error) {
      console.error('Error getting comment detail:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!Validators.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid UUID format' });
        return;
      }

      const validation = Validators.validateUpdateComment(req.body);
      
      if (!validation.isValid) {
        res.status(400).json({ 
          error: 'Validation failed', 
          details: validation.errors 
        });
        return;
      }

      const updateData: UpdateCommentDTO = {
        content: req.body.content.trim()
      };

      const comment = await CommentModel.update(id, updateData);

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.status(200).json({ data: comment });
    } catch (error) {
      console.error('Error updating comment:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!Validators.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid UUID format' });
        return;
      }

      const deleted = await CommentModel.softDelete(id);

      if (!deleted) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting comment:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}