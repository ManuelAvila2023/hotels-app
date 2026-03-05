import request from 'supertest';
import app from '../src/app.js';

let reviewId;
let hotelId;
let cityId;
let token;
let userId;

const testUser = {
  firstName: 'Admin',
  lastName: 'Reviews',
  email: `admin_reviews_${Date.now()}@example.com`,
  password: 'Password123',
  gender: 'other'
};

const testCity = {
  name: 'Lima',
  country: 'Peru',
  countryId: 'PE'
};

const testHotel = {
  name: 'Hotel Reviews Test',
  description: 'Hotel para pruebas de reseñas',
  price: 90.00,
  address: 'Av. Larco 456',
  lat: -12.1219,
  lon: -77.0295
};

const testReview = {
  rating: 4,
  comment: 'Muy buen hotel, lo recomiendo'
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

  // Crear ciudad y hotel
  const cityRes = await request(app)
    .post('/api/cities')
    .set('Authorization', `Bearer ${token}`)
    .send(testCity);
  cityId = cityRes.body.id;

  const hotelRes = await request(app)
    .post('/api/hotels')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...testHotel, cityId });
  hotelId = hotelRes.body.id;
});

afterAll(async () => {
  await request(app)
    .delete(`/api/hotels/${hotelId}`)
    .set('Authorization', `Bearer ${token}`);
  await request(app)
    .delete(`/api/cities/${cityId}`)
    .set('Authorization', `Bearer ${token}`);
  await request(app)
    .delete(`/api/users/${userId}`)
    .set('Authorization', `Bearer ${token}`);
});

// GET /reviews -> público
test('GET /reviews -> Obtener todas las reseñas (sin token)', async () => {
  const res = await request(app).get('/api/reviews');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('total');
  expect(res.body).toHaveProperty('results');
  expect(res.body.results).toBeInstanceOf(Array);
  console.log(res.body);
});

// POST /reviews -> sin token devuelve 401
test('POST /reviews -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .post('/api/reviews')
    .send({ ...testReview, hotelId });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// POST /reviews -> privado, userId desde el token
test('POST /reviews -> Crear una reseña', async () => {
  const res = await request(app)
    .post('/api/reviews')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...testReview, hotelId });
  reviewId = res.body.id;
  expect(res.status).toBe(201);
  expect(res.body.rating).toBe(testReview.rating);
  expect(res.body.comment).toBe(testReview.comment);
  expect(res.body.hotelId).toBe(hotelId);
  expect(res.body.userId).toBe(userId);
  console.log(res.body);
});

// GET /reviews?hotelId=... -> filtrar por hotel
test('GET /reviews?hotelId=... -> Filtrar reseñas por hotel', async () => {
  const res = await request(app).get(`/api/reviews?hotelId=${hotelId}`);
  expect(res.status).toBe(200);
  expect(res.body.results).toBeInstanceOf(Array);
  expect(res.body.results.length).toBeGreaterThan(0);
  res.body.results.forEach(review => {
    expect(review.hotelId).toBe(hotelId);
  });
  console.log(res.body);
});

// GET /reviews?offset=0&perPage=1 -> paginación
test('GET /reviews?offset=0&perPage=1 -> Paginación funciona', async () => {
  const res = await request(app).get('/api/reviews?offset=0&perPage=1');
  expect(res.status).toBe(200);
  expect(res.body.results).toBeInstanceOf(Array);
  expect(res.body.results.length).toBeLessThanOrEqual(1);
  expect(res.body.total).toBeGreaterThanOrEqual(0);
  console.log(res.body);
});

// PUT /reviews/:id -> sin token devuelve 401
test('PUT /reviews/:id -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .put(`/api/reviews/${reviewId}`)
    .send({ rating: 5 });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// PUT /reviews/:id -> solo actualiza rating y comment
test('PUT /reviews/:id -> Actualizar rating y comment', async () => {
  const updateData = { rating: 5, comment: 'Excelente hotel, lo recomiendo mucho' };
  const res = await request(app)
    .put(`/api/reviews/${reviewId}`)
    .set('Authorization', `Bearer ${token}`)
    .send(updateData);
  expect(res.status).toBe(200);
  expect(res.body.rating).toBe(updateData.rating);
  expect(res.body.comment).toBe(updateData.comment);
  // userId y hotelId no deben cambiar
  expect(res.body.userId).toBe(userId);
  expect(res.body.hotelId).toBe(hotelId);
  console.log(res.body);
});

// DELETE /reviews/:id -> sin token devuelve 401
test('DELETE /reviews/:id -> Sin token devuelve 401', async () => {
  const res = await request(app).delete(`/api/reviews/${reviewId}`);
  expect(res.status).toBe(401);
});

// DELETE /reviews/:id -> privado
test('DELETE /reviews/:id -> Eliminar una reseña', async () => {
  const res = await request(app)
    .delete(`/api/reviews/${reviewId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(204);
});
