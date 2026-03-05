import request from 'supertest';
import app from '../src/app.js';

let bookingId;
let hotelId;
let cityId;
let token;
let userId;

const testUser = {
  firstName: 'Admin',
  lastName: 'Bookings',
  email: `admin_bookings_${Date.now()}@example.com`,
  password: 'Password123',
  gender: 'female'
};

const testCity = {
  name: 'Buenos Aires',
  country: 'Argentina',
  countryId: 'AR'
};

const testHotel = {
  name: 'Hotel Booking Test',
  description: 'Hotel para pruebas de reservas',
  price: 120.00,
  address: 'Av. Corrientes 1234',
  lat: -34.6037,
  lon: -58.3816
};

const testBooking = {
  checkIn: '2026-03-01',
  checkOut: '2026-03-05'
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

// GET /bookings -> sin token devuelve 401
test('GET /bookings -> Sin token devuelve 401', async () => {
  const res = await request(app).get('/api/bookings');
  expect(res.status).toBe(401);
  console.log(res.body);
});

// POST /bookings -> sin token devuelve 401
test('POST /bookings -> Sin token devuelve 401', async () => {
  const res = await request(app).post('/api/bookings').send({ ...testBooking, hotelId });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// POST /bookings -> privado, userId desde el token
test('POST /bookings -> Crear una reserva', async () => {
  const res = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...testBooking, hotelId });
  bookingId = res.body.id;
  expect(res.status).toBe(201);
  expect(res.body.hotelId).toBe(hotelId);
  expect(res.body.userId).toBe(userId);
  expect(res.body.checkIn).toBe(testBooking.checkIn);
  expect(res.body.checkOut).toBe(testBooking.checkOut);
  console.log(res.body);
});

// GET /bookings -> privado, solo reservas del usuario logueado
test('GET /bookings -> Obtener reservas del usuario logueado', async () => {
  const res = await request(app)
    .get('/api/bookings')
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  expect(res.body.length).toBeGreaterThan(0);
  // Todas las reservas deben pertenecer al usuario logueado
  res.body.forEach(booking => {
    expect(booking.userId).toBe(userId);
  });
  console.log(res.body);
});

// PUT /bookings/:id -> sin token devuelve 401
test('PUT /bookings/:id -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .put(`/api/bookings/${bookingId}`)
    .send({ checkIn: '2026-04-01' });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// PUT /bookings/:id -> solo actualiza checkIn y checkOut
test('PUT /bookings/:id -> Actualizar checkIn y checkOut', async () => {
  const updateData = { checkIn: '2026-04-01', checkOut: '2026-04-07' };
  const res = await request(app)
    .put(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${token}`)
    .send(updateData);
  expect(res.status).toBe(200);
  expect(res.body.checkIn).toBe(updateData.checkIn);
  expect(res.body.checkOut).toBe(updateData.checkOut);
  // userId y hotelId no deben cambiar
  expect(res.body.userId).toBe(userId);
  expect(res.body.hotelId).toBe(hotelId);
  console.log(res.body);
});

// PUT /bookings/:id -> userId y hotelId no se pueden actualizar
test('PUT /bookings/:id -> userId y hotelId se ignoran en el body', async () => {
  const res = await request(app)
    .put(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ checkIn: '2026-05-01', checkOut: '2026-05-03', userId: 9999, hotelId: 9999 });
  expect(res.status).toBe(200);
  expect(res.body.userId).toBe(userId);
  expect(res.body.hotelId).toBe(hotelId);
  console.log(res.body);
});

// DELETE /bookings/:id -> sin token devuelve 401
test('DELETE /bookings/:id -> Sin token devuelve 401', async () => {
  const res = await request(app).delete(`/api/bookings/${bookingId}`);
  expect(res.status).toBe(401);
});

// DELETE /bookings/:id -> privado
test('DELETE /bookings/:id -> Eliminar una reserva', async () => {
  const res = await request(app)
    .delete(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(204);
});
