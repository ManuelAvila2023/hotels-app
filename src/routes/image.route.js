import { Router } from 'express';
import { getAll, remove } from '../controllers/image.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.route('/images')
    .get(verifyToken, getAll)

router.route('/images/:id')
    .delete(verifyToken, remove);

export default router;