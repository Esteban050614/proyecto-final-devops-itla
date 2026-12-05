const { createApp } = require('./app');
const PORT = process.env.PORT || 3000;
const app = createApp();
const server = app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`));

function cerrarServidor() {
  server.close(() => {
    app.locals.db.close();
    process.exit(0);
  });
}
process.on('SIGINT', cerrarServidor);
process.on('SIGTERM', cerrarServidor);
