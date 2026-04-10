import { Request, Response } from 'express';
import { PostModel } from '../models/Post';
import { Validators } from '../utils/validators';
import { CreatePostDTO, UpdatePostDTO } from '../types';

export class PostController {
  static async listAll(req: Request, res: Response): Promise<void> {
    try {
      const posts = await PostModel.findAll();
      res.status(200).json({ data: posts });
    } catch (error) {
      console.error('Error listing posts:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const validation = Validators.validateCreatePost(req.body);
      
      if (!validation.isValid) {
        res.status(400).json({ 
          error: 'Validation failed', 
          details: validation.errors 
        });
        return;
      }

      const postData: CreatePostDTO = {
        username: req.body.username.trim(),
        title: req.body.title.trim(),
        content: req.body.content.trim()
      };

      const post = await PostModel.create(postData);
      res.status(201).json({ data: post });
    } catch (error) {
      console.error('Error membuat post:', error);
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

      const post = await PostModel.findByIdWithComments(id);

      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.status(200).json({ data: post });
    } catch (error) {
      console.error('Error mendapatkan post detail:', error);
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

      const validation = Validators.validateUpdatePost(req.body);
      
      if (!validation.isValid) {
        res.status(400).json({ 
          error: 'Validation failed', 
          details: validation.errors 
        });
        return;
      }

      const updateData: UpdatePostDTO = {};
      if (req.body.title) updateData.title = req.body.title.trim();
      if (req.body.content) updateData.content = req.body.content.trim();

      const post = await PostModel.update(id, updateData);

      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.status(200).json({ data: post });
    } catch (error) {
      console.error('Error updating post:', error);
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

      const deleted = await PostModel.softDelete(id);

      if (!deleted) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error menghapus post:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}