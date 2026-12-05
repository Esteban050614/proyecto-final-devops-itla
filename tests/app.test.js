const request = require('supertest');
const { createApp } = require('../src/app');

describe('API de tareas con SQLite', () => {
  let app;
  beforeEach(() => { app = createApp({ dbPath: ':memory:' }); });
  afterEach(() => { app.locals.db.close(); });

  test('GET /health confirma que la aplicación y SQLite funcionan', async () => {
    const r = await request(app).get('/health');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ estado: 'ok', baseDatos: 'conectada' });
  });

  test('POST /api/tareas crea una tarea', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'Configurar pipeline' });
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ id: 1, titulo: 'Configurar pipeline', completada: false });
  });

  test('POST /api/tareas sin título devuelve 400', async () => {
    const r = await request(app).post('/api/tareas').send({});
    expect(r.status).toBe(400);
  });

  test('POST /api/tareas rechaza títulos de más de 120 caracteres', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'a'.repeat(121) });
    expect(r.status).toBe(400);
  });

  test('PATCH /api/tareas/:id alterna completada', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Escribir pruebas' });
    const r = await request(app).patch('/api/tareas/1');
    expect(r.status).toBe(200);
    expect(r.body.completada).toBe(true);
  });

  test('PATCH de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).patch('/api/tareas/99');
    expect(r.status).toBe(404);
  });

  test('DELETE /api/tareas/:id elimina una tarea', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Eliminar' });
    const r = await request(app).delete('/api/tareas/1');
    expect(r.status).toBe(204);
    const lista = await request(app).get('/api/tareas');
    expect(lista.body).toHaveLength(0);
  });

  test('DELETE de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).delete('/api/tareas/99');
    expect(r.status).toBe(404);
  });

  test('GET /metrics cuenta solicitudes y tareas', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Medir' });
    const r = await request(app).get('/metrics');
    expect(r.body.tareas).toBe(1);
    expect(r.body.solicitudes).toBeGreaterThanOrEqual(2);
    expect(r.body).toHaveProperty('alertaErrores');
  });

  test('GET /api/tareas devuelve las tareas guardadas', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Persistencia' });
    const r = await request(app).get('/api/tareas');
    expect(r.body[0].titulo).toBe('Persistencia');
  });

test('GET /metrics activa alerta al alcanzar tres errores 500', async () => {
  const appConAlerta = createApp({
    dbPath: ':memory:',
    alertThreshold: 3
  });

  appConAlerta.get('/error-simulado', (req, res) => {
    res.status(500).json({ error: 'Error simulado' });
  });

  try {
    await request(appConAlerta).get('/error-simulado');
    await request(appConAlerta).get('/error-simulado');
    await request(appConAlerta).get('/error-simulado');

    const respuesta = await request(appConAlerta).get('/metrics');

    expect(respuesta.body.errores).toBe(3);
    expect(respuesta.body.alertaErrores).toBe(true);
    expect(respuesta.body.umbralAlerta).toBe(3);
  } finally {
    appConAlerta.locals.db.close();
  }
});
});
