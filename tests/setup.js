import sequelize from '../src/db/connect.js';

jest.setTimeout(30000);

beforeAll(async () => {
  await sequelize.sync({ alter: true, force: false });
});