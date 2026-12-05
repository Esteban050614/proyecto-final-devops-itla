# Proyecto Final DevOps — ITLA 2026-C-3

Aplicación web de lista de tareas construida con Node.js, Express y SQLite. El proyecto demuestra la aplicación de prácticas DevOps mediante persistencia de datos, pruebas automatizadas, contenedores Docker, integración continua, publicación de imágenes y monitoreo básico.

## Información del estudiante

- Nombre: Esteban López Madera
- Matrícula: 2024-0036
- Modalidad: Proyecto individual
- Instituto Tecnológico de las Américas (ITLA)

## Tecnologías

- Node.js 20+ y Express 4
- SQLite mediante `better-sqlite3`
- HTML, CSS y JavaScript
- Jest y Supertest para pruebas automatizadas
- ESLint para análisis estático del código
- Docker y Docker Compose para la ejecución en contenedores
- Git y GitHub para el control de versiones
- GitHub Actions para CI/CD
- GitHub Container Registry (GHCR) para publicar la imagen Docker

## Requisitos

- Git
- Node.js 20 o superior y npm para la ejecución local
- Docker Desktop para la ejecución mediante contenedores
- Cuenta de GitHub para gestionar el repositorio y el pipeline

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

Abrir en el navegador:

http://localhost:3000

En caso de que PowerShell bloquee la ejecución de npm, se puede utilizar `npm.cmd` en lugar de `npm`.

## Base de datos

La aplicación utiliza SQLite mediante la biblioteca `better-sqlite3`.

La base de datos se crea automáticamente en `data/tareas.db` al iniciar la aplicación. Si se desea utilizar otra ubicación, se puede configurar mediante la variable de entorno `DB_PATH`.

La aplicación también crea automáticamente el directorio necesario cuando no existe.

La información almacenada se conserva entre reinicios de la aplicación. En Docker, la persistencia se garantiza mediante un volumen.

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

La imagen Docker utiliza Node.js 20 sobre Alpine Linux para mantener un entorno ligero. Además, la aplicación se ejecuta con un usuario sin privilegios administrativos y cuenta con una comprobación automática de salud (`HEALTHCHECK`) que consulta el endpoint `/health`.

### Construir la imagen

```bash
docker build -t tareas-devops .
```

### Ejecutar el contenedor

```bash
docker run -d --name tareas-devops -p 3000:3000 -v tareas-data:/app/data tareas-devops
```

La aplicación estará disponible en:

http://localhost:3000

### Verificar el funcionamiento

Abrir en el navegador:

http://localhost:3000/health

Si todo funciona correctamente, la aplicación devolverá el estado de funcionamiento y conexión de SQLite.

### Persistencia de datos

Se utiliza un volumen Docker llamado `tareas-data` para conservar la información de SQLite aunque el contenedor sea eliminado y creado nuevamente.

En Docker Compose, el volumen puede incluir automáticamente un prefijo correspondiente al nombre del proyecto.

### Ejecución con Docker Compose

Como alternativa a la ejecución manual, el proyecto incluye un archivo `compose.yaml` que facilita la construcción y ejecución de la aplicación.

```bash
docker compose up -d --build
```

Para verificar el estado del contenedor:

```bash
docker compose ps
```

Para consultar los registros:

```bash
docker compose logs -f
```

Para detener y eliminar el contenedor sin perder los datos almacenados:

```bash
docker compose down
```

Los datos se conservan mediante un volumen persistente de Docker.

No se debe utilizar `docker compose down -v` si se desea conservar la información almacenada.

La ejecución manual y Docker Compose son alternativas. No deben ejecutarse simultáneamente utilizando el mismo nombre de contenedor y puerto.

## Pruebas y calidad

El proyecto utiliza ESLint para verificar la calidad del código y Jest junto con Supertest para ejecutar pruebas automatizadas de la API.

```bash
npm run lint
npm test
```

Jest genera un informe de cobertura en el directorio `coverage/`. La suite utiliza una base SQLite en memoria para mantener las pruebas aisladas de los datos de producción.

### Resultados obtenidos

| Indicador | Resultado |
|---|---|
| Pruebas automatizadas aprobadas | 11 de 11 |
| Cobertura de sentencias | 93.24 % |
| Cobertura de líneas | 93.24 % |
| Cobertura de ramas | 73.80 % |
| Cobertura de funciones | 100 % |
| Análisis estático | Sin errores |
| Vulnerabilidades detectadas en producción | 0 |

Las pruebas permiten verificar el funcionamiento de la API, las operaciones sobre las tareas, las validaciones, el estado de la aplicación y el mecanismo de monitoreo y alertas.

### Seguridad de las dependencias

Para verificar las vulnerabilidades conocidas en las dependencias de producción se utiliza:

```bash
npm audit --omit=dev
```

Durante la revisión final no se detectaron vulnerabilidades en las dependencias de producción. La auditoría completa identificó 18 vulnerabilidades moderadas relacionadas con las dependencias de desarrollo.

## Pipeline CI/CD

El proyecto utiliza GitHub Actions para automatizar la revisión del código, las pruebas y la publicación de la imagen Docker.

El workflow se encuentra en:

`.github/workflows/ci.yml`

Se ejecuta automáticamente cuando se realizan cambios mediante `push` a la rama `main` o cuando se abre un pull request dirigido a esa rama.

El pipeline está dividido en dos trabajos:

### 1. Calidad, pruebas y Docker

- Descarga el código del repositorio.
- Configura Node.js 20 e instala las dependencias.
- Ejecuta el análisis estático mediante ESLint.
- Ejecuta las pruebas automatizadas con Jest.
- Genera el informe de cobertura.
- Construye la imagen Docker para comprobar que la aplicación puede empaquetarse correctamente.

### 2. Publicación de imagen en GHCR

Este trabajo se ejecuta únicamente cuando los cambios se envían mediante `push` a la rama `main` y el trabajo anterior finaliza correctamente.

- Inicia sesión en GitHub Container Registry (GHCR).
- Construye y publica la imagen Docker.
- Genera dos etiquetas para la imagen: `latest` y el identificador del commit.

La autenticación utiliza `GITHUB_TOKEN`, proporcionado automáticamente por GitHub Actions, con permisos de escritura sobre los paquetes.

Si alguna de las verificaciones del primer trabajo falla, la imagen no se publica.

### Flujo del pipeline

```text
Push a GitHub
      |
      v
Instalación de dependencias
      |
      v
Análisis estático (ESLint)
      |
      v
Pruebas automatizadas (Jest)
      |
      v
Construcción de imagen Docker
      |
      v
Publicación en GHCR
```

### Resultados del pipeline

La ejecución número 9, correspondiente al commit `d8a86f3`, finalizó correctamente con los siguientes resultados:

| Trabajo | Estado | Duración |
|---|---|---|
| Calidad, pruebas y Docker | Exitoso | 29 segundos |
| Publicación de imagen en GHCR | Exitoso | 27 segundos |
| Ejecución completa | Exitosa | 1 minuto y 3 segundos |

Las ejecuciones del pipeline pueden consultarse en:

https://github.com/Esteban050614/proyecto-final-devops-itla/actions

## GitHub Container Registry (GHCR)

La imagen Docker del proyecto está disponible públicamente en GitHub Container Registry.

### Descargar la imagen

```bash
docker pull ghcr.io/esteban050614/proyecto-final-devops-itla:latest
```

### Ejecutar la imagen publicada

```bash
docker run -d --name tareas-ghcr -p 3001:3000 -v tareas-ghcr-data:/app/data ghcr.io/esteban050614/proyecto-final-devops-itla:latest
```

La aplicación estará disponible en:

http://localhost:3001

Esta opción permite ejecutar la aplicación sin necesidad de construir la imagen localmente ni instalar Node.js.

## Monitoreo y alertas

La aplicación incorpora un sistema básico de monitoreo para supervisar su funcionamiento y detectar errores durante la ejecución.

### Health Check

El endpoint `GET /health` comprueba que la aplicación esté funcionando y que exista conexión con SQLite.

http://localhost:3000/health

### Métricas

El endpoint `GET /metrics` proporciona información sobre:

- Cantidad de solicitudes recibidas.
- Cantidad de errores del servidor.
- Cantidad de tareas almacenadas.
- Tiempo de actividad de la aplicación.
- Estado de la alerta.
- Umbral de errores configurado.

http://localhost:3000/metrics

### Registro de eventos

Cada solicitud genera un registro JSON con el método HTTP, ruta, código de respuesta, duración y fecha.

Estos registros permiten consultar el comportamiento de la aplicación e identificar posibles problemas durante su ejecución.

### Sistema de alertas

Cuando se alcanza el umbral configurado de errores HTTP 500 o superiores, la aplicación genera una alerta en la consola mediante `console.warn`.

El umbral de errores es configurable y tiene un valor predeterminado de 3.

La alerta se genera una sola vez durante la ejecución de la aplicación.

El funcionamiento de este mecanismo se verifica mediante una prueba automatizada.

## Manual de operaciones

| Operación | Comando o ruta |
|---|---|
| Iniciar localmente | `npm start` |
| Ejecutar pruebas | `npm test` |
| Revisar calidad estática | `npm run lint` |
| Auditar dependencias de producción | `npm audit --omit=dev` |
| Iniciar Docker Compose | `docker compose up -d --build` |
| Ver contenedores activos | `docker ps` |
| Consultar estado de Docker Compose | `docker compose ps` |
| Consultar salud | `GET /health` |
| Consultar métricas | `GET /metrics` |
| Consultar logs | `docker logs -f tareas-devops` |
| Consultar logs de Compose | `docker compose logs -f` |
| Detener el contenedor manual | `docker stop tareas-devops` |
| Detener Docker Compose | `docker compose down` |

### Verificación de persistencia

Para comprobar que la información se conserva correctamente:

1. Iniciar la aplicación mediante Docker Compose.
2. Crear una tarea desde la interfaz web.
3. Ejecutar `docker compose down`.
4. Ejecutar `docker compose up -d`.
5. Acceder nuevamente a la aplicación.
6. Verificar que la tarea creada anteriormente continúa almacenada.

## Lecciones aprendidas y desafíos

Durante el desarrollo del proyecto enfrenté diferentes desafíos técnicos que me permitieron comprender mejor el funcionamiento de un entorno DevOps.

### 1. Configuración del entorno Node.js

Tuve dificultades al ejecutar npm desde PowerShell debido a las políticas de ejecución de Windows. Solucioné el problema utilizando `npm.cmd` para ejecutar los comandos.

### 2. Configuración de Docker

Encontré problemas relacionados con la ubicación de los archivos Docker Compose y la configuración inicial del motor Docker. Verifiqué la estructura del proyecto y logré construir y ejecutar correctamente los contenedores.

También comprobé que la información almacenada se conserva después de eliminar y crear nuevamente el contenedor mediante el uso de volúmenes.

### 3. Pruebas automatizadas

Durante la implementación del monitoreo y las alertas encontré errores relacionados con las métricas y su inicialización. Corregí la lógica de la aplicación y amplié las pruebas automatizadas hasta conseguir 11 pruebas aprobadas.

### 4. Integración continua y publicación

Configuré GitHub Actions para ejecutar ESLint, las pruebas automatizadas, construir la imagen Docker y publicarla en GitHub Container Registry.

Esto me permitió comprender cómo automatizar las verificaciones del código antes de publicar una nueva versión de la aplicación.

### 5. Monitoreo y alertas

Implementé los endpoints `/health` y `/metrics`, además de registros JSON y un mecanismo de alerta automática cuando se alcanza el umbral de errores.

### 6. Sincronización del repositorio

Durante la actualización final del proyecto encontré un conflicto de sincronización debido a que existían cambios en GitHub que todavía no estaban disponibles en mi repositorio local.

Solucioné el problema descargando los cambios remotos e integrándolos mediante `git pull --rebase`, conservando tanto las modificaciones de la documentación como los cambios locales.

## Conclusión

El desarrollo de este proyecto me permitió comprender cómo integrar desarrollo, pruebas, contenedores, automatización, publicación y monitoreo dentro de un mismo flujo de trabajo.

Mediante la implementación de estas prácticas pude comprobar la importancia de automatizar procesos, verificar la calidad del código y mantener un entorno de ejecución consistente.

El resultado es una aplicación funcional que puede ejecutarse localmente o mediante Docker, cuenta con pruebas automatizadas, persistencia de datos, monitoreo básico y un pipeline CI/CD para automatizar la publicación de su imagen.