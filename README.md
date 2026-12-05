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

La base de datos utiliza SQLite mediante la biblioteca `better-sqlite3`. Se crea automáticamente en `data/tareas.db` al iniciar la aplicación. Si se desea utilizar otra ubicación, se puede configurar mediante la variable de entorno `DB_PATH`. La aplicación también crea automáticamente el directorio necesario cuando no existe.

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
### Persistencia de datos

Se utiliza un volumen Docker llamado `tareas-data`, que permite conservar la información de SQLite aunque el contenedor sea eliminado y creado nuevamente.

La imagen Docker utiliza Node.js 20 sobre Alpine Linux para mantener un entorno ligero. Además, la aplicación se ejecuta con un usuario sin privilegios administrativos y cuenta con una comprobación automática de salud (`HEALTHCHECK`) que consulta el endpoint `/health` cada 30 segundos.

## Pruebas y calidad

```bash
npm run lint
npm test
```

Jest ejecuta pruebas de la API con Supertest y genera el informe de cobertura en `coverage/`. La suite utiliza una base SQLite en memoria para mantener cada prueba aislada.

## Pipeline CI/CD

El proyecto utiliza GitHub Actions para automatizar la revisión del código, las pruebas y la publicación de la imagen Docker. El workflow se encuentra en `.github/workflows/ci.yml`.

Se ejecuta automáticamente cuando se realizan cambios mediante `push` a la rama `main` o cuando se abre un pull request dirigido a esa rama.

El pipeline está dividido en dos trabajos:

**1. Calidad, pruebas y Docker**

- Descarga el código del repositorio.
- Configura Node.js 20 e instala las dependencias.
- Ejecuta el análisis estático mediante ESLint.
- Ejecuta las pruebas automatizadas con Jest y genera el informe de cobertura.
- Construye la imagen Docker para comprobar que la aplicación puede empaquetarse correctamente.

**2. Publicación de imagen en GHCR**

Este trabajo se ejecuta únicamente cuando los cambios se envían mediante `push` a la rama `main` y el trabajo anterior finaliza correctamente.

- Inicia sesión en GitHub Container Registry (GHCR).
- Construye y publica la imagen Docker.
- Genera dos etiquetas para la imagen: `latest` y el identificador del commit.

La autenticación utiliza `GITHUB_TOKEN`, proporcionado automáticamente por GitHub Actions, con permisos de escritura sobre los paquetes.

## Monitoreo y alertas

La aplicación incorpora un sistema básico de monitoreo para supervisar su funcionamiento y detectar errores durante la ejecución.

Las principales funcionalidades son:

- **Health Check (`GET /health`):** comprueba que la aplicación esté funcionando y que exista conexión con SQLite.
- **Métricas (`GET /metrics`):** muestra la cantidad de solicitudes recibidas, errores del servidor, tareas almacenadas y tiempo de actividad.
- **Registro de eventos:** cada solicitud genera un registro JSON con el método HTTP, ruta, código de respuesta, duración y fecha.
- **Sistema de alertas:** cuando se alcanza el umbral configurado de errores HTTP 500 o superiores, la aplicación genera una alerta en la consola mediante `console.warn`.

El umbral de errores es configurable y tiene un valor predeterminado de 3. La alerta se genera una sola vez durante la ejecución de la aplicación.

Este mecanismo permite identificar problemas y supervisar el comportamiento del sistema.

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

Durante el desarrollo del proyecto enfrenté diferentes desafíos técnicos que me permitieron comprender mejor el funcionamiento de un entorno DevOps.

**1. Configuración del entorno Node.js**

Tuve dificultades al ejecutar npm desde PowerShell debido a las políticas de ejecución de Windows. Solucioné el problema utilizando `npm.cmd` para ejecutar los comandos.

**2. Configuración de Docker**

Encontré problemas relacionados con la ubicación de los archivos Docker Compose y la configuración inicial del motor Docker. Verifiqué la estructura del proyecto y logré construir y ejecutar correctamente los contenedores.

**3. Pruebas automatizadas**

Durante la implementación del monitoreo y las alertas encontré errores relacionados con las métricas y su inicialización. Corregí la lógica de la aplicación y amplié las pruebas automatizadas hasta conseguir 11 pruebas aprobadas.

**4. Integración continua y publicación**

Configuré GitHub Actions para ejecutar ESLint, las pruebas automatizadas, construir la imagen Docker y publicarla en GitHub Container Registry.

**5. Monitoreo y alertas**

Implementé los endpoints `/health` y `/metrics`, además de registros JSON y un mecanismo de alerta automática cuando se alcanza el umbral de errores.

**Aprendizaje general:** El proyecto me permitió comprender cómo integrar desarrollo, pruebas, contenedores, automatización, publicación y monitoreo dentro de un mismo flujo de trabajo.


## Licencia

MIT
