import { Router } from 'express';
import userRoutes from './user.route.js';
import cityRoutes from './city.route.js';
import hotelRoutes from './hotel.route.js';
import imageRoutes from './image.route.js';
import bookingRoutes from './booking.route.js';
import reviewRoutes from './review.route.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a la API' });
});

router.use('/api', userRoutes);
router.use('/api', cityRoutes);
router.use('/api', hotelRoutes);
router.use('/api', imageRoutes);
router.use('/api', bookingRoutes);
router.use('/api', reviewRoutes);


export default router;