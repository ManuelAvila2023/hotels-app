import { Router } from 'express';
import { getAll, create, remove, update } from '../controllers/booking.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.route('/bookings')
    .get(verifyToken, getAll)
    .post(verifyToken, create);

router.route('/bookings/:id')
    .put(verifyToken, update)
    .delete(verifyToken, remove);

export default router;