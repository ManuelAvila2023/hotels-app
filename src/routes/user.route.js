import { Router } from 'express';
import { getAll, create, getOne, remove, update, login } from '../controllers/user.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.route('/users')
  .get(verifyToken, getAll)
  .post(create);

router.route('/users/login')
  .post(login);

router.route('/users/:id')
  .get(verifyToken, getOne)
  .put(verifyToken, update)
  .delete(verifyToken, remove);

export default router;