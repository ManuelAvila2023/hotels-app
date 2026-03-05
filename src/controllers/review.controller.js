import { catchError } from '../middlewares/catchError.js';
import Review from '../models/review.model.js';
import User from '../models/user.model.js';

export const getAll = catchError(async (req, res) => {
    const { hotelId, offset, perPage } = req.query;
    const where = {};
    if (hotelId) where.hotelId = hotelId;
    const results = await Review.findAll({
        where,
        include: [{
            model: User,
            attributes: ['id', 'firstName', 'lastName']
        }],
        offset: parseInt(offset) || 0,
        limit: parseInt(perPage) || 10
    });
    const total = await Review.count({ where });
    return res.json({ total, results });
});

export const create = catchError(async (req, res) => {
    const result = await Review.create({...req.body, userId: req.user.id});
    return res.status(201).json(result);
});

export const getOne = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Review.findByPk(id, {
        include: [{ 
            model: User, 
            attributes: ['id', 'firstName', 'lastName'] 
        }]
    });
    if (!result) return res.sendStatus(404);
    return res.json(result);
});

export const remove = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Review.destroy({ where: { id, userId: req.user.id } });
    if (result === 0) return res.sendStatus(404);
    return res.sendStatus(204);
});

export const update = catchError(async (req, res) => {
    const { id } = req.params;
    const result = await Review.update(
        req.body,
        { where: { id, userId: req.user.id }, returning: true }
    );
    if (result[0] === 0) return res.sendStatus(404);
    return res.json(result[1][0]);
});
