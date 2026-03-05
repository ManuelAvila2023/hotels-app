import { Op, Sequelize } from 'sequelize';
import { catchError } from '../middlewares/catchError.js';
import Hotel from '../models/hotel.model.js';
import City from '../models/city.model.js';
import Image from '../models/image.model.js';
import Review from '../models/review.model.js';
import { uploadBufferToCloudinary } from '../lib/cloudinary.js';

export const getAll = catchError(async (req, res) => {
    const {name, cityId} = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (cityId) where.cityId = cityId;
    const results = await Hotel.findAll({ 
        where,
        include: [City, Image, {
            model: Review,
            attributes: []
        }],
        attributes: {
            include: [
                [Sequelize.fn('ROUND', Sequelize.fn('AVG', Sequelize.col('reviews.rating')), 2), 'rating']
            ]
        },
        group: ['hotel.id', 'city.id', 'images.id']
    });
    return res.json(results);
});

export const create = catchError(async (req, res) => {
    const result = await Hotel.create(req.body);
    return res.status(201).json(result);
});

export const getOne = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Hotel.findByPk(id, {
        include: [City, Image, {
            model: Review,
            attributes: []
        }],
        attributes: {
            include: [
                [Sequelize.fn('ROUND', Sequelize.fn('AVG', Sequelize.col('reviews.rating')), 2), 'rating']
            ]
        },
        group: ['hotel.id', 'city.id', 'images.id']
    });
    if (!result) return res.sendStatus(404);
    return res.json(result);
});

export const remove = catchError(async (req, res) => {
    const { id } = req.params;
    await Hotel.destroy({ where: { id } });
    return res.sendStatus(204);
});

export const update = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Hotel.update(
        req.body,
        { where: { id }, returning: true }
    );
    if (result[0] === 0) return res.sendStatus(404);
    return res.json(result[1][0]);
});

// 1. Recuperar el id del hotel de los parámetros
// 2. Buscar el hotel en la base de datos
// 3. Si no existe, devolver un 404
// 4. Recuperar el array de imágenes del cuerpo de la petición
// 5. Recorrer las imágenes y crear una entrada en la tabla Image por cada una, asociándola al hotel
// 6. Agregar las imágenes creadas a un array y subirlas a la db
// 7. Devolver las imágenes creadas

export const addHotelImages = catchError(async (req, res) => {
  const { id } = req.params;

  const result = await Hotel.findByPk(id);
  if (!result) return res.sendStatus(404);

  if (!req.files || req.files.length === 0) return res.sendStatus(400);

  const uploadPromise = req.files.map(file =>
    uploadBufferToCloudinary(file.buffer, 'hotels')
  );

  const uploadImages = await Promise.all(uploadPromise);

  const imagesFiles = uploadImages.map(img => ({
    url: img.url,
    hotelId: id
  }));

  const images = await Image.bulkCreate(imagesFiles);

  return res.status(201).json(images);
});
