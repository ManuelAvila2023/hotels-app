import { catchError } from '../middlewares/catchError.js';
import Booking from '../models/booking.model.js';
import Hotel from '../models/hotel.model.js';
import Image from '../models/image.model.js';
import City from '../models/city.model.js';

export const getAll = catchError(async (req, res) => {
    const where = { userId: req.user?.id };
    const { hotelId } = req.query;
    if (hotelId) where.hotelId = hotelId;
    const results = await Booking.findAll({
         where,
        include: [{
            model: Hotel,
            attributes: ['id', 'name', 'price'],
            include: [{
                model: Image,
                attributes: ['id', 'url'],
                limit: 1
            },
            {
                model: City,
                attributes: ['id', 'name']
            }]
        }]
    });
    return res.json(results);
});

export const create = catchError(async (req, res) => {
    const result = await Booking.create({ ...req.body, userId: req.user?.id });
    return res.status(201).json(result);
});

export const getOne = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Booking.findByPk(id, {
        include: [{
            model: Hotel,
            attributes: ['id', 'name', 'price'],
            include: [{ model: Image, attributes: ['id', 'url'], limit: 1 },
            {
                model: City,
                attributes: ['id', 'name']
            }]
        }]
    });
    if (!result) return res.sendStatus(404);
    return res.json(result);
});

export const remove = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Booking.destroy({ where: { id, userId: req.user?.id } });
    if (result === 0) return res.sendStatus(404);
    return res.sendStatus(204);
});

export const update = catchError(async (req, res) => {
    const { id } = req.params;
    const { userId, hotelId, ...data } = req.body;
    const result = await Booking.update(
        data,
        { where: { id }, returning: true }
    );
    if (result[0] === 0) return res.sendStatus(404);
    return res.json(result[1][0]);
});
