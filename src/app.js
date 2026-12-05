
const express = require('express');
const path = require('path');
const { createDatabase } = require('./database');

function createApp(options = {}) {
  const app = express();
  const db = options.db || createDatabase(options.dbPath);

  // Configuracion del sistema de alertas
  const UMBRAL_ERRORES = options.alertThreshold ?? 3;

  const metrics = {
    solicitudes: 0,
    errores: 0,
    inicio: Date.now(),
    alertaErrores: false
  };

  app.use(express.json({ limit: '10kb' }));

  // Registro y monitoreo de solicitudes
  app.use((req, res, next) => {
    metrics.solicitudes++;

    const inicioSolicitud = Date.now();

    res.on('finish', () => {
      // Contabilizar errores del servidor
      if (res.statusCode >= 500) {
        metrics.errores++;

        // Activar alerta al alcanzar el umbral
        if (
          metrics.errores >= UMBRAL_ERRORES &&
          !metrics.alertaErrores
        ) {
          metrics.alertaErrores = true;

          console.warn(JSON.stringify({
            nivel: 'alerta',
            mensaje: 'Se alcanzo el umbral de errores',
            errores: metrics.errores,
            umbral: UMBRAL_ERRORES,
            fecha: new Date().toISOString()
          }));
        }
      }

      // Registrar informacion de cada solicitud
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

  // Archivos del frontend
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Comprobacion de salud de la aplicacion y SQLite
  app.get('/health', (req, res) => {
    try {
      db.prepare('SELECT 1').get();

      res.json({
        estado: 'ok',
        baseDatos: 'conectada'
      });
    } catch {
      res.status(503).json({ estado: 'error' });
    }
  });

  // Endpoint de monitoreo y metricas
  app.get('/metrics', (req, res) => {
    const totalTareas = db
      .prepare('SELECT COUNT(*) AS total FROM tareas')
      .get().total;

    res.json({
      solicitudes: metrics.solicitudes,
      errores: metrics.errores,
      tareas: totalTareas,
      segundosActivo: Math.round(
        (Date.now() - metrics.inicio) / 1000
      ),
      alertaErrores: metrics.alertaErrores,
      umbralAlerta: UMBRAL_ERRORES
    });
  });

  // Obtener todas las tareas
  app.get('/api/tareas', (req, res) => {
    const tareas = db
      .prepare('SELECT id, titulo, completada, creada_en FROM tareas ORDER BY id')
      .all()
      .map(tarea => ({
        ...tarea,
        completada: Boolean(tarea.completada)
      }));

    res.json(tareas);
  });

  // Crear una tarea
  app.post('/api/tareas', (req, res) => {
    const titulo = req.body &&
      typeof req.body.titulo === 'string'
      ? req.body.titulo.trim()
      : '';

    if (!titulo) {
      return res.status(400).json({
        error: 'El título es obligatorio'
      });
    }

    if (titulo.length > 120) {
      return res.status(400).json({
        error: 'El título no puede superar 120 caracteres'
      });
    }

    const resultado = db
      .prepare('INSERT INTO tareas (titulo) VALUES (?)')
      .run(titulo);

    const tarea = db
      .prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?')
      .get(resultado.lastInsertRowid);

    res.status(201).json({
      ...tarea,
      completada: Boolean(tarea.completada)
    });
  });

  // Actualizar el estado de una tarea
  app.patch('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const tarea = db
      .prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?')
      .get(id);

    if (!tarea) {
      return res.status(404).json({
        error: 'Tarea no encontrada'
      });
    }

    db.prepare('UPDATE tareas SET completada = ? WHERE id = ?')
      .run(tarea.completada ? 0 : 1, id);

    const actualizada = db
      .prepare('SELECT id, titulo, completada, creada_en FROM tareas WHERE id = ?')
      .get(id);

    res.json({
      ...actualizada,
      completada: Boolean(actualizada.completada)
    });
  });

  // Eliminar una tarea
  app.delete('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const resultado = db
      .prepare('DELETE FROM tareas WHERE id = ?')
      .run(id);

    if (resultado.changes === 0) {
      return res.status(404).json({
        error: 'Tarea no encontrada'
      });
    }

    res.status(204).send();
  });

  app.locals.db = db;

  return app;
}

module.exports = { createApp };
