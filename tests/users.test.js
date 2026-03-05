import request from 'supertest';
import app from '../src/app.js';

let userId;
let token;

const testUser = {
  firstName: 'Juan',
  lastName: 'Perez',
  email: `testuser_${Date.now()}@example.com`,
  password: 'Password123',
  gender: 'male'
};

// POST /users -> registrar usuario (público)
test('POST /users -> Crear un nuevo usuario', async () => {
  const res = await request(app).post('/api/users').send(testUser);
  userId = res.body.id;
  expect(res.status).toBe(201);
  expect(res.body.email).toBe(testUser.email);
  expect(res.body.firstName).toBe(testUser.firstName);
  expect(res.body.password).toBeUndefined();
  console.log(res.body);
});

// POST /users -> email duplicado devuelve 409
test('POST /users -> No permite email duplicado', async () => {
  const res = await request(app).post('/api/users').send(testUser);
  expect(res.status).toBe(409);
  console.log(res.body);
});

// POST /users/login -> login (público)
test('POST /users/login -> Login exitoso', async () => {
  const res = await request(app).post('/api/users/login').send({
    email: testUser.email,
    password: testUser.password
  });
  token = res.body.token;
  expect(res.status).toBe(200);
  expect(res.body.token).toBeDefined();
  expect(res.body.user).toBeDefined();
  expect(res.body.user.password).toBeUndefined();
  console.log(res.body);
});

// POST /users/login -> credenciales inválidas
test('POST /users/login -> Credenciales inválidas devuelven 401', async () => {
  const res = await request(app).post('/api/users/login').send({
    email: testUser.email,
    password: 'wrongpassword'
  });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// GET /users -> privado, requiere token
test('GET /users -> Obtener todos los usuarios (con token)', async () => {
  const res = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.body).toBeInstanceOf(Array);
  console.log(res.body);
});

// GET /users -> sin token devuelve 401
test('GET /users -> Sin token devuelve 401', async () => {
  const res = await request(app).get('/api/users');
  expect(res.status).toBe(401);
  console.log(res.body);
});

// PUT /users/:id -> actualizar usuario (privado)
test('PUT /users/:id -> Actualizar un usuario', async () => {
  const updateData = { firstName: 'Carlos', lastName: 'Lopez' };
  const res = await request(app)
    .put(`/api/users/${userId}`)
    .set('Authorization', `Bearer ${token}`)
    .send(updateData);
  expect(res.status).toBe(200);
  expect(res.body.firstName).toBe(updateData.firstName);
  expect(res.body.lastName).toBe(updateData.lastName);
  console.log(res.body);
});

// PUT /users/:id -> sin token devuelve 401
test('PUT /users/:id -> Sin token devuelve 401', async () => {
  const res = await request(app)
    .put(`/api/users/${userId}`)
    .send({ firstName: 'Fail' });
  expect(res.status).toBe(401);
  console.log(res.body);
});

// DELETE /users/:id -> privado
test('DELETE /users/:id -> Eliminar un usuario', async () => {
  const res = await request(app)
    .delete(`/api/users/${userId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(204);
});

// DELETE /users/:id -> sin token devuelve 401
test('DELETE /users/:id -> Sin token devuelve 401', async () => {
  const res = await request(app).delete(`/api/users/${userId}`);
  expect(res.status).toBe(401);
});
