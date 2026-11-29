# Wanted API

API de carteles de personas buscadas, desarrollada con Node.js, Express y MongoDB.

Permite consultar carteles públicamente y aportar pistas anónimas. Los agentes registrados pueden crear carteles y gestionar los suyos. El administrador puede gestionar cualquier cartel y activar o desactivar cuentas.

## Tecnologías

- Node.js y Express.
- MongoDB y Mongoose.
- bcrypt para el hash de contraseñas.
- JWT para autenticación.
- Vitest para tests unitarios.
- Swagger UI y swagger-jsdoc para documentación interactiva.
- Docker Compose para ejecutar MongoDB.

## Requisitos

- Node.js: versión utilizada durante el desarrollo, 22.22.1.
- npm.
- Docker con Docker Compose.

## Instalación

Clona el repositorio y entra en la carpeta:

```bash
git clone https://github.com/jonmikel027/wanted.git
cd wanted
```

Instala las dependencias:

```bash
npm ci
```

Crea el archivo de configuración:

```bash
cp .env.example .env
```

## Variables de entorno

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| `SERVER_PORT` | Puerto de Express | `3000` |
| `MONGO_URI` | URI de conexión a MongoDB | `mongodb://127.0.0.1:27017/wanted` |
| `JWT_SECRET` | Clave secreta para firmar y verificar tokens | Generar una clave propia |
| `JWT_EXPIRES_IN` | Duración de los tokens | `24h` |
| `JWT_ALGORITHM` | Algoritmo de firma | `HS256` |

Para generar una clave secreta:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado en `JWT_SECRET` dentro de `.env`.

El archivo `.env` no debe subirse al repositorio. `.env.example` contiene la configuración de referencia sin secretos reales.

## Arranque

Inicia MongoDB desde la raíz del proyecto:

```bash
docker compose up -d
```

MongoDB utiliza el puerto local `27017` y un volumen persistente para conservar los datos.

Arranca la API en desarrollo:

```bash
npm run dev
```

También puedes arrancarla sin reinicio automático:

```bash
npm start
```

La aplicación conecta con MongoDB antes de empezar a escuchar peticiones.

Con el puerto predeterminado:

- Estado del servidor: http://localhost:3000/health
- Documentación Swagger: http://localhost:3000/docs

Para detener MongoDB:

```bash
docker compose down
```

Este comando conserva el volumen de datos.

## Registro y autenticación

El registro requiere una placa autorizada que todavía no esté utilizada.

Las placas de demostración se definen en `src/config/authorizedBadges.js`:

| Placa | Rol |
|---|---|
| `001` | `admin` |
| `002` | `user` |
| `003` | `user` |

Estas placas no son cuentas precreadas. En una base de datos nueva hay que registrarlas mediante `POST /auth/register`, eligiendo nombre y contraseña.

La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial admitido.

El rol se obtiene de la placa autorizada; no lo elige el cliente.

Tras iniciar sesión mediante `POST /auth/login`, la API devuelve un token JWT. Para acceder a rutas protegidas, envíalo en la cabecera:

```http
Authorization: Bearer TU_TOKEN
```

En Swagger, ejecuta el login, copia el token y pégalo en **Authorize**, sin escribir el prefijo `Bearer`.

Las cuentas desactivadas no pueden iniciar sesión ni utilizar rutas protegidas, aunque tengan un token emitido anteriormente.

## Endpoints

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/health` | Público | Comprobar el servidor |
| POST | `/auth/register` | Público, con placa autorizada libre | Registrar usuario |
| POST | `/auth/login` | Público | Iniciar sesión |
| GET | `/posters` | Público | Listar carteles sin pistas |
| GET | `/posters/:posterId` | Autenticación opcional | Consultar un cartel; con sesión incluye pistas |
| POST | `/posters` | Usuario autenticado | Crear cartel |
| PATCH | `/posters/:posterId` | Creador o administrador | Editar cartel |
| DELETE | `/posters/:posterId` | Creador o administrador | Eliminar cartel |
| POST | `/posters/:posterId/leads` | Público, con buzón abierto | Enviar pista anónima |
| GET | `/posters/:posterId/leads` | Usuario autenticado | Consultar pistas |
| DELETE | `/posters/:posterId/leads/:leadId` | Creador del cartel o administrador | Eliminar pista |
| GET | `/users` | Administrador | Listar usuarios |
| PATCH | `/users/:userId/status` | Administrador | Activar o desactivar usuario |

La documentación de cuerpos, parámetros y respuestas está disponible en `/docs`.

Las peticiones ejecutadas desde Swagger utilizan la base de datos real de la aplicación.

## Tests

Ejecuta:

```bash
npm test
```

Los tests unitarios no requieren arrancar MongoDB ni el servidor.

Cubren:

- Validación de contraseñas.
- Middleware de autorización de administrador.
- Permisos del creador y administrador sobre carteles.
- Autenticación obligatoria y opcional, simulando la verificación JWT y la consulta de usuarios.

## Estructura

| Carpeta | Responsabilidad |
|---|---|
| `src/config` | Conexión a MongoDB, placas autorizadas y configuración de Swagger |
| `src/routes` | Métodos, rutas y middlewares de cada endpoint |
| `src/controllers` | Gestión de peticiones y respuestas HTTP |
| `src/services` | Lógica de negocio y acceso a datos |
| `src/models` | Modelos y esquemas Mongoose |
| `src/middlewares` | Autenticación, autorización, validación de identificadores y errores |
| `src/utils` | Funciones auxiliares de validación y permisos |
| `src/docs` | Documentación OpenAPI en YAML |
| `tests` | Tests unitarios |
| `docs` | Documentación del proyecto |

`src/serverApp.js` configura Express y `src/startServer.js` conecta la base de datos y arranca el servidor.

## Alcance de la entrega

La entrega se centra en la API y su documentación interactiva.

Las vistas EJS están en desarrollo en la rama `feat/vistas` y no forman parte de la versión final de la API.

## Autor

Jon Mikel Arias