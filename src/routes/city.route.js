import { Router } from 'express';
import { getAll, create, getOne, remove, update } from '../controllers/city.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.route('/cities')
    .get(getAll)
    .post(verifyToken ,create);

router.route('/cities/:id')
    .get(getOne)
    .put(verifyToken, update)
    .delete(verifyToken, remove);

export default router;