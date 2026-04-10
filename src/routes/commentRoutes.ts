import { Router } from 'express';
import { CommentController } from '../controllers/commentController';

const router = Router();

router.get('/', CommentController.listAll);
router.post('/', CommentController.create);
router.get('/:id', CommentController.detail);
router.put('/:id', CommentController.update);
router.delete('/:id', CommentController.delete);

export default router;