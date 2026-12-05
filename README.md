# Proyecto Final DevOps — ITLA 2026-C-3

Aplicación web de lista de tareas construida con Node.js, Express y SQLite. El proyecto demuestra persistencia de datos, pruebas automatizadas, contenedores Docker, integración continua y monitoreo básico.

## Integrantes

- Esteban López Madera - 2024-0036
- Proyecto individual
- Instituto Tecnológico de las Américas (ITLA)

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


Clonar el repositorio:

```bash
git clone https://github.com/Esteban050614/proyecto-final-devops-itla.git
```

Entrar en la carpeta del proyecto:

```bash
cd proyecto-final-devops-itla
```

Instalar las dependencias:

```bash
npm install
```

Ejecutar el análisis estático:

```bash
npm run lint
```

Ejecutar las pruebas automatizadas:

```bash
npm test
```

Iniciar la aplicación:

```bash
npm start
```

Abrir en el navegador: `http://localhost:3000`.

La base de datos se crea automáticamente en `data/tareas.db`. Para cambiar su ubicación, define la variable de entorno `DB_PATH`.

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

## ## Docker

La aplicación utiliza Docker para empaquetar el backend y sus dependencias en un contenedor, facilitando su ejecución en diferentes entornos.

### Construir la imagen

```bash
docker build -t tareas-devops .
```

### Ejecutar el contenedor

```bash
docker run -d --name tareas-devops -p 3000:3000 -v tareas-data:/app/data tareas-devops
```

### Verificar el funcionamiento

Abre en el navegador:

`http://localhost:3000/health`

Si todo funciona correctamente, la aplicación devolverá el estado de conexión de SQLite.

### Persistencia de datos

Se utiliza un volumen Docker llamado `tareas-data`, que permite conservar la información de SQLite aunque el contenedor sea eliminado y creado nuevamente.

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

## ## Monitoreo y alertas

- `GET /health` permite comprobar la disponibilidad de la aplicación y la conexión con SQLite.
- `GET /metrics` expone el número de solicitudes, errores HTTP 5xx, tareas registradas y tiempo de actividad.
- Cada solicitud genera un registro JSON por stdout con el método, ruta, código de estado, duración y fecha.
- El sistema cuenta con un umbral de tres errores HTTP 5xx para activar una alerta automática.
- Cuando se alcanza el umbral, se genera un mensaje de advertencia mediante `console.warn`, indicando la cantidad de errores, el umbral y la fecha.
- El campo `alertaErrores` permite consultar si la alerta se ha activado, mientras que `umbralAlerta` muestra el límite configurado.

Este mecanismo proporciona monitoreo básico y alertas mediante los registros de la aplicación, sin depender de servicios externos.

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

Durante el desarrollo del proyecto encontramos diferentes desafíos técnicos que nos permitieron comprender mejor el funcionamiento de un entorno DevOps.

**1. Configuración del entorno Node.js**

Tuvimos dificultades al ejecutar npm desde PowerShell debido a las políticas de ejecución de Windows. Solucionamos el problema utilizando `npm.cmd` para ejecutar los comandos.

**2. Configuración de Docker**

Encontramos problemas relacionados con la ubicación de los archivos Docker Compose y la configuración inicial del motor Docker. Verificamos la estructura del proyecto y logramos construir y ejecutar correctamente los contenedores.

**3. Pruebas automatizadas**

Durante la implementación del monitoreo y las alertas encontramos errores relacionados con las métricas y su inicialización. Corregimos la lógica de la aplicación y ampliamos las pruebas automatizadas hasta conseguir 11 pruebas aprobadas.

**4. Integración continua y publicación**

Configuramos GitHub Actions para ejecutar ESLint, las pruebas automatizadas, construir la imagen Docker y publicarla en GitHub Container Registry.

**5. Monitoreo y alertas**

Implementamos los endpoints `/health` y `/metrics`, además de registros JSON y un mecanismo de alerta automática cuando se alcanza el umbral de errores.

**Aprendizaje general:** El proyecto nos permitió comprender cómo integrar desarrollo, pruebas, contenedores, automatización, publicación y monitoreo dentro de un mismo flujo de trabajo.


## Licencia

MIT
