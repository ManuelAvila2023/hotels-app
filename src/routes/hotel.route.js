import { Router } from 'express';
import { getAll, create, getOne, remove, update, addHotelImages } from '../controllers/hotel.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';
import upload from '../middlewares/upload.js';

const router = Router();

router.route('/hotels')
    .get(getAll)
    .post(verifyToken ,create);

router.route('/hotels/:id')
    .get(getOne)
    .put(verifyToken, update)
    .delete(verifyToken, remove);

router.route('/hotels/:id/images')
  .post(verifyToken, upload.array('images'), addHotelImages);    

export default router;