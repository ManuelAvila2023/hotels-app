import { DataTypes } from 'sequelize';
import db from '../db/connect.js';
import Hotel from './hotel.model.js';

const Image = db.define('image', {
    url: {
        type: DataTypes.TEXT,
        allowNull: false
    },
});

Image.belongsTo(Hotel, { foreignKey: 'hotelId' });
Hotel.hasMany(Image, { foreignKey: 'hotelId' });

export default Image;