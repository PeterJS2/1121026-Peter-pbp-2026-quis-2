import { Router } from 'express';
import { PostController } from '../controllers/postController';

const router = Router();

router.get('/', PostController.listAll);
router.post('/', PostController.create);
router.get('/:id', PostController.detail);
router.put('/:id', PostController.update);
router.delete('/:id', PostController.delete);

export default router;