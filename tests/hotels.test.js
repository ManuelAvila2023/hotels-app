import request from 'supertest';
import app from '../src/app.js';

let hotelId;
let cityId;
let token;
let userId;

const testUser = {
  firstName: 'Admin',
  lastName: 'Hotels',
  email: `admin_hotels_${Date.now()}@example.com`,
  password: 'Password123',
  gender: 'male'
};

const testCity = {
  name: 'Bogota',
  country: 'Colombia',
  countryId: 'CO'
};

const testHotel = {
  name: 'Hotel Test',
  description: 'Un hotel de prueba para los tests',
  price: 150.00,
  address: 'Calle 123 #45-67',
  lat: 4.7110,
  lon: -74.0721
};

beforeAll(async () => {
  // Crear usuario y obtener token
  const userRes = await request(app).post('/api/users').send(testUser);
  userId = userRes.body.id;
  const loginRes = await request(app).post('/api/users/login').send({
    email: testUser.email,
    password: testUser.password
  });
  token = loginRes.body.token;

  // Crear ciudad para los hoteles
  const cityRes = await request(app)
    .post('/api/cities')
    .set('Authorization', `Bearer ${token}`)
    .send(testCity);
  cityId = cityRes.body.id;
});

afterAll(async () => {
  await request(app)
    .delete(`/api/cities/${cityId}`)
    .set('Authorization', `Bearer ${token}`);
  await request(app)
    .delete(`/api/users/${userId}`)
    .set('Authorization', `Bearer ${token}`);
});

// GET /hotels -> público
test('GET /hotels -> Obtener todos los hoteles', async () => {
  const res = await request(app).get('/api/hotels');
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  console.log(res.body);
});

// POST /hotels -> privado
test('POST /hotels -> Crear un nuevo hotel', async () => {
  const res = await request(app)
    .post('/api/hotels')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...testHotel, cityId });
  hotelId = res.body.id;
  expect(res.status).toBe(201);
  expect(res.body.name).toBe(testHotel.name);
  expect(res.body.cityId).toBe(cityId);
  console.log(res.body);
});

// POST /hotels -> sin token devuelve 401
test('POST /hotels -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .post('/api/hotels')
    .send({ ...testHotel, cityId });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// GET /hotels?name=... -> filtro por nombre
test('GET /hotels?name=... -> Filtrar hoteles por nombre', async () => {
  const res = await request(app).get('/api/hotels?name=Hotel Test');
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  expect(res.body.length).toBeGreaterThan(0);
  expect(res.body[0].name).toContain('Hotel Test');
  console.log(res.body);
});

// GET /hotels?cityId=... -> filtro por ciudad
test('GET /hotels?cityId=... -> Filtrar hoteles por ciudad', async () => {
  const res = await request(app).get(`/api/hotels?cityId=${cityId}`);
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  expect(res.body.length).toBeGreaterThan(0);
  expect(res.body[0].cityId).toBe(cityId);
  console.log(res.body);
});

// GET /hotels -> incluye campo average (puede ser null si no hay reviews)
test('GET /hotels -> Respuesta incluye campo rating/average', async () => {
  const res = await request(app).get('/api/hotels');
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  // El campo rating existe (puede ser null si no hay reviews)
  res.body.forEach(hotel => {
    expect(Object.keys(hotel)).toContain('rating');
  });
  console.log(res.body);
});

// GET /hotels/:id -> público
test('GET /hotels/:id -> Obtener un hotel por id', async () => {
  const res = await request(app).get(`/api/hotels/${hotelId}`);
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(hotelId);
  expect(res.body.name).toBe(testHotel.name);
  console.log(res.body);
});

// GET /hotels/:id -> id inexistente devuelve 404
test('GET /hotels/:id -> Id inexistente devuelve 404', async () => {
  const res = await request(app).get('/api/hotels/999999');
  expect(res.status).toBe(404);
  console.log(res.body);
});

// PUT /hotels/:id -> privado
test('PUT /hotels/:id -> Actualizar un hotel', async () => {
  const updateData = { name: 'Hotel Actualizado', price: 200.00 };
  const res = await request(app)
    .put(`/api/hotels/${hotelId}`)
    .set('Authorization', `Bearer ${token}`)
    .send(updateData);
  expect(res.status).toBe(200);
  expect(res.body.name).toBe(updateData.name);
  console.log(res.body);
});

// PUT /hotels/:id -> sin token devuelve 401
test('PUT /hotels/:id -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .put(`/api/hotels/${hotelId}`)
    .send({ name: 'Fail' });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// DELETE /hotels/:id -> sin token devuelve 401
test('DELETE /hotels/:id -> Sin token devuelve 401', async () => {
  const res = await request(app).delete(`/api/hotels/${hotelId}`);
  expect(res.status).toBe(401);
});

// DELETE /hotels/:id -> privado
test('DELETE /hotels/:id -> Eliminar un hotel', async () => {
  const res = await request(app)
    .delete(`/api/hotels/${hotelId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(204);
});
