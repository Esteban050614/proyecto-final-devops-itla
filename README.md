# Proyecto Final DevOps — ITLA 2026-C-3

Aplicación web de lista de tareas construida con Node.js, Express y SQLite. El proyecto demuestra persistencia de datos, pruebas automatizadas, contenedores Docker, integración continua y monitoreo básico.

## Tecnologías

- Node.js 20+ y Express 4
- SQLite mediante `better-sqlite3`
- Jest y Supertest para pruebas automatizadas
- Docker para empaquetar la aplicación
- GitHub Actions para CI/CD
- GitHub Container Registry (GHCR) para publicar la imagen Docker

## Requisitos

- Git
- Node.js 20 o superior y npm
- Docker Desktop (opcional, para ejecutar el contenedor)
- Cuenta de GitHub y repositorio público

## Instalación local

```bash
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
cd TU_REPOSITORIO
npm install
npm run lint
npm test
npm start
```

Abre `http://localhost:3000`. La base de datos se crea automáticamente en `data/tareas.db`. Para cambiar su ubicación, define la variable `DB_PATH`.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Comprueba la aplicación y la conexión SQLite |
| GET | `/metrics` | Devuelve solicitudes, errores, tareas y estado de alerta |
| GET | `/api/tareas` | Lista las tareas |
| POST | `/api/tareas` | Crea una tarea; requiere `{ "titulo": "..." }` |
| PATCH | `/api/tareas/:id` | Cambia el estado completada/pendiente |
| DELETE | `/api/tareas/:id` | Elimina una tarea |

Los títulos son obligatorios y tienen un máximo de 120 caracteres. Los errores de validación devuelven HTTP 400 y los identificadores inexistentes HTTP 404.

## Docker

```bash
docker build -t tareas-devops .
docker run -d --name tareas-devops -p 3000:3000 -v tareas-data:/app/data tareas-devops
```

El volumen `tareas-data` conserva la base de datos aunque se elimine y cree nuevamente el contenedor. Verifica el estado con `http://localhost:3000/health`.

## Pruebas y calidad

```bash
npm run lint
npm test
```

Jest ejecuta pruebas de la API con Supertest y genera el informe de cobertura en `coverage/`. La suite utiliza una base SQLite en memoria para mantener cada prueba aislada.

## Pipeline CI/CD

El workflow de GitHub Actions se encuentra en `.github/workflows/ci.yml`. Se ejecuta en los cambios enviados a `main` y en pull requests dirigidos a `main`. Las etapas previstas son:

1. Checkout del repositorio.
2. Instalación de Node.js y dependencias.
3. Análisis estático del código.
4. Pruebas automatizadas y cobertura.
5. Construcción de la imagen Docker.
6. Publicación de la imagen en GHCR al integrar cambios en `main`.

La publicación en GHCR utiliza `GITHUB_TOKEN`; no requiere Azure ni un secreto personal adicional. El repositorio debe ser público para que la imagen pueda configurarse como pública desde GitHub Packages.

## Monitoreo y alertas

- `GET /health` permite comprobar disponibilidad y conexión a SQLite.
- `GET /metrics` expone el número de solicitudes, errores HTTP 5xx, tareas y tiempo activo.
- Cada solicitud genera un log JSON por stdout con método, ruta, estado, duración y fecha.
- El campo `alertaErrores` se activa cuando el contador de errores 5xx es mayor que cero. En un entorno real, este indicador debe conectarse a un sistema de alertas que notifique al equipo.

## Manual de operaciones

- Iniciar localmente: `npm start`.
- Ejecutar pruebas: `npm test`.
- Revisar calidad estática: `npm run lint`.
- Consultar salud: `GET /health`.
- Consultar métricas: `GET /metrics`.
- Ver logs en Docker: `docker logs -f tareas-devops`.
- Detener el contenedor: `docker stop tareas-devops`.
- La base SQLite se conserva en el volumen Docker `tareas-data`.

## Lecciones aprendidas y desafíos

Completar esta sección con la experiencia real del equipo: problemas encontrados, causa, solución aplicada y aprendizajes obtenidos durante la implementación y demostración.

## Integrantes

- Nombre: [Integrante 1]
- Nombre: [Integrante 2]
- Nombre: [Integrante 3, si aplica]

## Licencia

MIT
