import { deleteFromCloudinary } from '../lib/cloudinary.js';
import { catchError } from '../middlewares/catchError.js';
import Image from '../models/image.model.js';

export const getAll = catchError(async (req, res) => {
    const results = await Image.findAll();
    return res.json(results);
});

export const remove = catchError(async (req, res) => {
    const { id } = req.params;
    const image = await Image.findByPk(id);
    if (!image) return res.status(404).json({ message: 'Image not found' });
    await deleteFromCloudinary(image.url);
    const result = await Image.destroy({ where: { id } });
    if (result === 0) return res.status(404).json({ message: 'Image not found' });
    return res.sendStatus(204);
});
