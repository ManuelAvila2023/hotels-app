import { DataTypes } from 'sequelize';
import db from '../db/connect.js';
import City from './city.model.js';

const Hotel = db.define('hotel', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL,
        allowNull: false
    },
    address: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lat: {
        type: DataTypes.DECIMAL,
        allowNull: false
    },
    lon: {
        type: DataTypes.DECIMAL,
        allowNull: false
    },
});

Hotel.belongsTo(City, { foreignKey: 'cityId' });
City.hasMany(Hotel, { foreignKey: 'cityId' });

export default Hotel;