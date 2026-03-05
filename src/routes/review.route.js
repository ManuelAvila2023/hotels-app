import { Router } from 'express';
import { getAll, create, remove, update } from '../controllers/review.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.route('/reviews')
    .get(getAll)
    .post(verifyToken, create);

router.route('/reviews/:id')
    .put(verifyToken, update)
    .delete(verifyToken, remove);

export default router;