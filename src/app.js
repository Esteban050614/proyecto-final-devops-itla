const express = require('express');
const path = require('path');
const { createDatabase } = require('./database');

function createApp(options = {}) {
  const app = express();
  const db = options.db || createDatabase(options.dbPath);
  const metricas = { solicitudes: 0, errores: 0, inicio: Date.now() };

  app.use(express.json({ limit: '10kb' }));

  // Cada solicitud queda registrada como JSON para facilitar su análisis.
  app.use((req, res, next) => {
    metricas.solicitudes++;
    const inicioSolicitud = Date.now();
    res.on('finish', () => {
      if (res.statusCode >= 500) metricas.errores++;
      if (process.env.NODE_ENV !== 'test') {
        console.log(JSON.stringify({
          nivel: res.statusCode >= 500 ? 'error' : 'info',
          metodo: req.method,
          ruta: req.path,
          estado: res.statusCode,
          duracion_ms: Date.now() - inicioSolicitud,
          fecha: new Date().toISOString()
        }));
      }
    });
    next();
  });

  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/health', (req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ estado: 'ok', baseDatos: 'conectada' });
    } catch {
    res.status(503).json({ estado: 'error' });
}
  });

  app.get('/metrics', (req, res) => {
    const totalTareas = db.prepare('SELECT COUNT(*) AS total FROM tareas').get().total;
    res.json({
      solicitudes: metricas.solicitudes,
      errores: metricas.errores,
      tareas: totalTareas,
      segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000),
      alertaErrores: metricas.errores > 0
    });
  });

  app.get('/api/tareas', (req, res) => {
    const tareas = db.prepare('SELECT id, titulo, completada, creada_en FROM tareas ORDER BY id').all()
      .map(tarea => ({ ...tarea, completada: Boolean(tarea.completada) }));
    res.json(tareas);
  });

  app.post('/api/tareas', (req, res) => {
    const titulo = req.body && typeof req.body.titulo === 'string' ? req.body.titulo.trim() : '';
    if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });
    if (titulo.length > 120) return res.status(400).json({ error: 'El título no puede superar 120 caracteres' });

    const resultado = db.prepare('INSERT INTO tareas (titulo) VALUES (?)').run(titulo);
    const tarea = db.prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?').get(resultado.lastInsertRowid);
    res.status(201).json({ ...tarea, completada: Boolean(tarea.completada) });
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'ID inválido' });
    const tarea = db.prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?').get(id);
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    db.prepare('UPDATE tareas SET completada = ? WHERE id = ?').run(tarea.completada ? 0 : 1, id);
    const actualizada = db.prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?').get(id);
    res.json({ ...actualizada, completada: Boolean(actualizada.completada) });
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'ID inválido' });
    const resultado = db.prepare('DELETE FROM tareas WHERE id = ?').run(id);
    if (resultado.changes === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).send();
  });

  app.locals.db = db;
  return app;
}

module.exports = { createApp };
