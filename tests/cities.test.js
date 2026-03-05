import request from 'supertest';
import app from '../src/app.js';

let cityId;
let token;
let userId;

const testUser = {
  firstName: 'Admin',
  lastName: 'Cities',
  email: `admin_cities_${Date.now()}@example.com`,
  password: 'Password123',
  gender: 'other'
};

const testCity = {
  name: 'Ciudad de Mexico',
  country: 'Mexico',
  countryId: 'MX'
};

beforeAll(async () => {
  const userRes = await request(app).post('/api/users').send(testUser);
  userId = userRes.body.id;
  const loginRes = await request(app).post('/api/users/login').send({
    email: testUser.email,
    password: testUser.password
  });
  token = loginRes.body.token;
});

afterAll(async () => {
  await request(app)
    .delete(`/api/users/${userId}`)
    .set('Authorization', `Bearer ${token}`);
});

// GET /cities -> público
test('GET /cities -> Obtener todas las ciudades', async () => {
  const res = await request(app).get('/api/cities');
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  console.log(res.body);
});

// POST /cities -> privado
test('POST /cities -> Crear una nueva ciudad', async () => {
  const res = await request(app)
    .post('/api/cities')
    .set('Authorization', `Bearer ${token}`)
    .send(testCity);
  cityId = res.body.id;
  expect(res.status).toBe(201);
  expect(res.body.name).toBe(testCity.name);
  expect(res.body.country).toBe(testCity.country);
  expect(res.body.countryId).toBe(testCity.countryId);
  console.log(res.body);
});

// POST /cities -> sin token devuelve 401
test('POST /cities -> Sin token devuelve 401', async () => {
  const res = await request(app).post('/api/cities').send(testCity);
  expect(res.status).toBe(401);
  console.log(res.body);
});

// GET /cities/:id -> público
test('GET /cities/:id -> Obtener una ciudad por id', async () => {
  const res = await request(app).get(`/api/cities/${cityId}`);
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(cityId);
  expect(res.body.name).toBe(testCity.name);
  console.log(res.body);
});

// GET /cities/:id -> id inexistente devuelve 404
test('GET /cities/:id -> Id inexistente devuelve 404', async () => {
  const res = await request(app).get('/api/cities/999999');
  expect(res.status).toBe(404);
  console.log(res.body);
});

// PUT /cities/:id -> privado
test('PUT /cities/:id -> Actualizar una ciudad', async () => {
  const updateData = { name: 'CDMX', country: 'Mexico', countryId: 'MX' };
  const res = await request(app)
    .put(`/api/cities/${cityId}`)
    .set('Authorization', `Bearer ${token}`)
    .send(updateData);
  expect(res.status).toBe(200);
  expect(res.body.name).toBe(updateData.name);
  console.log(res.body);
});

// PUT /cities/:id -> sin token devuelve 401
test('PUT /cities/:id -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .put(`/api/cities/${cityId}`)
    .send({ name: 'Fail' });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// DELETE /cities/:id -> sin token devuelve 401
test('DELETE /cities/:id -> Sin token devuelve 401', async () => {
  const res = await request(app).delete(`/api/cities/${cityId}`);
  expect(res.status).toBe(401);
});

// DELETE /cities/:id -> privado
test('DELETE /cities/:id -> Eliminar una ciudad', async () => {
  const res = await request(app)
    .delete(`/api/cities/${cityId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(204);
});
