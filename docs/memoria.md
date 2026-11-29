# Memoria del proyecto: Wanted API

**Autor:** Jon Mikel Arias  
**Proyecto:** Backend individual — BBK Bootcamp  
**Tecnologías principales:** Node.js, Express, MongoDB y Mongoose

## 1. Descripción de la API

Wanted es una API de temática ficticia policial que permite publicar carteles de personas buscadas y recibir pistas anónimas de la ciudadanía.

El objetivo del proyecto es aplicar los fundamentos del desarrollo backend: persistencia de datos, validaciones, autenticación, autorización, gestión de errores, separación de responsabilidades y pruebas unitarias.

### Funcionalidades

La ciudadanía puede consultar los carteles sin registrarse y enviar pistas anónimas cuando el cartel tiene abierto el buzón.

Los agentes registrados pueden crear carteles, editar o eliminar los suyos y consultar las pistas recibidas. También pueden eliminar las pistas asociadas a sus propios carteles.

El administrador puede gestionar cualquier cartel y sus pistas, además de listar usuarios y activar o desactivar cuentas.

### Entidades

| Entidad | Función | Almacenamiento |
|---|---|---|
| Usuario | Identifica al agente, su rol y el estado de su cuenta | Colección independiente |
| Cartel | Contiene los datos de la persona buscada y referencia a su creador | Colección independiente |
| Pista | Recoge un mensaje anónimo relacionado con un cartel | Subdocumento embebido en el cartel |

El proyecto cumple el requisito de tres entidades mediante dos colecciones y un array de subdocumentos.

### Alcance final

La entrega se centra en la API y su documentación interactiva con Swagger.

Se comenzaron unas vistas EJS en la rama `feat/vistas`, pero se dejaron fuera de la entrega principal para priorizar la calidad del backend y la documentación.

El diseño inicial contemplaba funcionalidades más amplias. El alcance final se redujo a usuarios, carteles y pistas para mantener una aplicación manejable y funcional.

## 2. Por qué MongoDB y qué habría cambiado con SQL

MongoDB era una de las tecnologías requeridas por el proyecto. En Wanted encaja especialmente con la relación entre carteles y pistas: cada pista pertenece a un único cartel y se consulta dentro de ese contexto.

Esto permite guardar las pistas como un array de subdocumentos dentro del cartel, sin crear una colección adicional.

Los usuarios tienen identidad propia y pueden crear varios carteles. Por eso se almacenan en una colección independiente y cada cartel guarda una referencia a su creador mediante un ObjectId.

Mongoose permite definir la estructura y las validaciones de los documentos desde la aplicación.

### Alternativa con SQL

El proyecto también sería viable con una base de datos relacional. Una estructura habitual utilizaría tres tablas:

| Tabla | Relación |
|---|---|
| usuarios | Almacena las cuentas |
| carteles | Incluye una clave foránea al usuario creador |
| pistas | Incluye una clave foránea al cartel |

Las pistas serían filas independientes en lugar de subdocumentos. Para combinar información se utilizarían consultas relacionadas o JOINs.

Las claves foráneas permitirían exigir desde la base de datos que las referencias apuntasen a registros existentes. Declarar una referencia en Mongoose no garantiza por sí solo esa integridad.

### Límites del modelo documental

El array de pistas hace crecer el documento del cartel. MongoDB limita el tamaño de cada documento a 16 MiB, por lo que no sería adecuado mantener un número ilimitado de pistas embebidas.

Si aumentara mucho el volumen o necesitáramos buscar y paginar pistas de forma independiente, sería conveniente trasladarlas a una colección propia con una referencia al cartel.

MongoDB resulta adecuado para el alcance actual, aunque SQL también sería una alternativa válida.

## 3. Modelo de datos

### 3.1. Usuario

El modelo `User` representa las cuentas de los agentes.

| Campo | Tipo | Reglas principales |
|---|---|---|
| `_id` | ObjectId | Generado automáticamente |
| `name` | String | Obligatorio, sin espacios en los extremos y máximo 50 caracteres |
| `badge` | String | Obligatorio, sin espacios en los extremos e índice único |
| `passwordHash` | String | Obligatorio; almacena el hash de la contraseña |
| `role` | String | `user` o `admin`; por defecto `user` |
| `isActive` | Boolean | Por defecto `true` |
| `createdAt` | Date | Gestionado mediante timestamps |
| `updatedAt` | Date | Gestionado mediante timestamps |

La placa se guarda como texto para conservar ceros iniciales, por ejemplo `"003"`.

La opción `unique` crea un índice único; no es una validación de Mongoose. El servicio también comprueba si la placa ya está registrada antes de crear la cuenta.

Las placas autorizadas se encuentran en `src/config/authorizedBadges.js`. Son una configuración de demostración, no una colección de MongoDB.

El rol se obtiene de esa configuración y no de un campo enviado por el cliente.

### 3.2. Cartel

El modelo `Poster` representa una publicación de búsqueda.

| Campo | Tipo | Reglas principales |
|---|---|---|
| `_id` | ObjectId | Generado automáticamente |
| `wantedPerson` | String | Obligatorio, trim y máximo 50 caracteres |
| `photoUrl` | String | Opcional, con trim |
| `info` | String | Obligatorio, trim y máximo 500 caracteres |
| `reward` | Number | Obligatorio, entero e igual o mayor que 1 |
| `status` | String | `wanted`, `arrested` o `cleared`; por defecto `wanted` |
| `openTipLine` | Boolean | Por defecto `false` |
| `createdBy` | ObjectId | Obligatorio; referencia al modelo `User` |
| `leads` | Array | Subdocumentos de pistas; por defecto vacío |
| `createdAt` | Date | Gestionado mediante timestamps |
| `updatedAt` | Date | Gestionado mediante timestamps |

La URL de la fotografía se almacena como texto. No se implementa subida de archivos ni se comprueba que la imagen exista.

El estado del cartel y la apertura del buzón son campos independientes. La recepción de pistas depende de `openTipLine`.

### 3.3. Pista

El esquema `leadSchema` define cada pista embebida.

| Campo | Tipo | Reglas principales |
|---|---|---|
| `_id` | ObjectId | Generado automáticamente para el subdocumento |
| `message` | String | Obligatorio, trim y máximo 500 caracteres |
| `createdAt` | Date | Fecha de creación automática |

No se guarda un usuario autor porque el envío de pistas es anónimo desde el punto de vista funcional: no exige registro ni asocia la pista a una cuenta.

Un mensaje compuesto únicamente por espacios queda vacío después del trim y no supera la validación de campo obligatorio.

### 3.4. Embebidos y referencias

| Relación | Decisión | Motivo |
|---|---|---|
| Cartel–Pista | Pistas embebidas en el cartel | Cada pista pertenece a un cartel y se gestiona dentro de él |
| Usuario–Cartel | Referencia mediante `createdBy` | Un usuario existe independientemente y puede crear varios carteles |

La referencia al creador evita repetir sus datos en cada publicación. Si cambia el nombre del agente, no es necesario actualizar todos sus carteles.

No se utiliza `populate()` en la implementación actual porque las operaciones necesitan principalmente el identificador del creador para comprobar permisos. Se podría incorporar si fuese necesario mostrar sus datos.

Al eliminar un cartel se eliminan también sus pistas, porque forman parte del mismo documento.

Desactivar una cuenta no elimina sus carteles ni libera su placa: la cuenta permanece almacenada y puede reactivarse.

## 4. Arquitectura

La aplicación utiliza módulos ES y separa las responsabilidades en carpetas.

| Carpeta o archivo | Responsabilidad |
|---|---|
| `src/routes` | Define los endpoints y el orden de sus middlewares |
| `src/controllers` | Recoge datos de la petición y construye respuestas HTTP |
| `src/services` | Contiene lógica de negocio y operaciones de acceso a datos |
| `src/models` | Define modelos, esquemas y validaciones de Mongoose |
| `src/middlewares` | Autenticación, autorización, validación de identificadores y errores |
| `src/utils` | Funciones auxiliares de validación y permisos |
| `src/config` | Conexión a MongoDB, placas autorizadas y configuración de Swagger |
| `src/docs` | Documentación OpenAPI en YAML |
| `tests` | Pruebas unitarias |
| `docs` | Documentación del proyecto |
| `src/serverApp.js` | Configura Express, sus rutas y middlewares |
| `src/startServer.js` | Carga el entorno, conecta MongoDB y arranca el servidor |

### Recorrido de una petición

Por ejemplo, al editar un cartel:

1. La ruta recibe `PATCH /posters/:posterId`.
2. El middleware autentica al usuario.
3. Otro middleware valida el formato del identificador.
4. El controlador busca el cartel y comprueba los permisos.
5. El servicio actualiza los campos permitidos mediante Mongoose.
6. El controlador devuelve el resultado.

Los controladores no reciben directamente cualquier objeto para guardarlo. En la edición se construye un objeto con los campos permitidos, evitando modificar propiedades como el creador o las pistas desde ese endpoint.

### Arranque y persistencia

La configuración de Express está separada del arranque. El servidor comienza a escuchar después de conectar con MongoDB.

MongoDB se ejecuta mediante Docker Compose. El puerto se publica en la interfaz local y los datos se guardan en un volumen persistente.

Docker Compose ejecuta la base de datos; la aplicación Node.js se arranca mediante los scripts de npm.

### Gestión de errores

Existe un middleware centralizado que trata:

- Errores de validación de Mongoose.
- JSON mal formado.
- Errores controlados con estado 400, 401, 403 o 404.
- Errores inesperados, que reciben una respuesta genérica 500.

Los errores controlados se crean con un mensaje y una propiedad `status`.

Se utilizan `return next(error)` y retornos tras las respuestas cuando es necesario terminar la función y evitar continuar hacia una segunda respuesta.

## 5. Seguridad

### 5.1. Registro

El registro requiere una placa incluida en la configuración de placas autorizadas y que todavía no esté registrada.

El servicio comprueba la placa y valida la contraseña. Después genera su hash con bcrypt utilizando un factor de coste de 10.

No se almacena la contraseña original. Las respuestas de registro, login y listado de usuarios seleccionan los campos que se devuelven y excluyen `passwordHash`.

El registro no devuelve un token. El usuario debe iniciar sesión después.

La lista fija de placas es suficiente para la demostración académica, pero no constituye por sí sola un mecanismo de verificación de identidad adecuado para un sistema real.

### 5.2. Login y JWT

El login comprueba:

1. Que la placa y contraseña tienen un formato válido.
2. Que los campos no están vacíos.
3. Que existe una cuenta con esa placa.
4. Que la contraseña coincide con su hash mediante bcrypt.
5. Que la cuenta está activa.

Si todo es correcto, se genera un JWT con el identificador y rol del usuario.

La clave, el algoritmo y la duración se obtienen de las variables de entorno.

El token se devuelve en el cuerpo de la respuesta. En las peticiones protegidas se envía mediante:

```http
Authorization: Bearer TOKEN
```

El JWT está firmado, no cifrado. Por ello no incluye contraseñas ni secretos.

### 5.3. Middleware de autenticación

`authenticateUser`:

- Comprueba que exista la cabecera de autorización.
- Comprueba el formato Bearer.
- Verifica firma, caducidad y algoritmo del JWT.
- Busca al usuario en la base de datos.
- Comprueba que la cuenta existe y está activa.
- Rellena `req.user` con el identificador y el rol actual.

Consultar la cuenta en cada petición permite que su desactivación bloquee tokens emitidos anteriormente.

También permite utilizar el rol actual almacenado en la base de datos, en lugar de confiar únicamente en el contenido del token.

### 5.4. Autenticación opcional

El detalle de un cartel admite acceso público y autenticado.

`optionalAuthenticateUser` continúa sin usuario cuando no recibe una cabecera de autorización. Si recibe una, delega en `authenticateUser`.

Por tanto, un token inválido no se trata como una visita anónima: produce el error correspondiente.

Sin sesión se devuelve el cartel sin pistas. Con una cuenta autenticada se incluyen también las pistas.

Las consultas públicas utilizan una selección de campos que excluye `leads`.

### 5.5. Autorización

| Acción | Público | Agente activo | Administrador activo |
|---|---|---|---|
| Consultar carteles | Sí | Sí | Sí |
| Enviar pistas con buzón abierto | Sí | Sí | Sí |
| Consultar pistas | No | Sí | Sí |
| Crear carteles | No | Sí | Sí |
| Editar o eliminar carteles | No | Solo propios | Todos |
| Eliminar pistas | No | De sus propios carteles | Todas |
| Listar usuarios | No | No | Sí |
| Cambiar el estado de cuentas | No | No | Sí |

`requireAdmin` restringe la gestión de usuarios al administrador.

`hasPosterPermissions` permite gestionar un cartel cuando el usuario es administrador o su identificador coincide con `createdBy`.

El creador se asigna desde `req.user`, no desde un identificador enviado por el cliente.

### 5.6. Configuración y límites

Los secretos se mantienen en `.env`, mientras que `.env.example` documenta las variables necesarias.

La API incorpora controles de acceso y validación, pero no se presenta como un sistema listo para producción. Quedan como mejoras la limitación de intentos de login, controles contra abuso del buzón y un procedimiento de recuperación de cuentas.

## 6. Endpoints

### 6.1. Estado y autenticación

| Método | Ruta | Acceso | Respuesta correcta |
|---|---|---|---|
| GET | `/health` | Público | 200, estado del servidor |
| POST | `/auth/register` | Público con placa autorizada libre | 201, datos del usuario sin contraseña |
| POST | `/auth/login` | Público | 200, token JWT y datos del usuario |

### 6.2. Carteles

| Método | Ruta | Acceso | Respuesta correcta |
|---|---|---|---|
| GET | `/posters` | Público | 200, array de carteles sin pistas |
| GET | `/posters/:posterId` | Autenticación opcional | 200, cartel público o detalle con pistas |
| POST | `/posters` | Cuenta activa autenticada | 201, cartel creado |
| PATCH | `/posters/:posterId` | Creador o administrador | 200, cartel actualizado |
| DELETE | `/posters/:posterId` | Creador o administrador | 200, confirmación de eliminación |

En la edición solo se permiten estos campos:

- `wantedPerson`
- `photoUrl`
- `info`
- `reward`
- `status`
- `openTipLine`

La respuesta del detalle cambia según la autenticación.

Sin token devuelve directamente el cartel. Con token válido devuelve:

```json
{
  "poster": {
    "_id": "identificador del cartel"
  },
  "leads": {
    "_id": "identificador del cartel",
    "leads": []
  }
}
```

El ejemplo muestra la estructura general: el objeto `poster` incluye los demás campos públicos.

La propiedad exterior `leads` contiene el resultado de la consulta del servicio, que incluye el identificador del cartel y su array de pistas.

### 6.3. Pistas

| Método | Ruta | Acceso | Respuesta correcta |
|---|---|---|---|
| POST | `/posters/:posterId/leads` | Público, con buzón abierto | 201, confirmación de envío |
| GET | `/posters/:posterId/leads` | Cuenta activa autenticada | 200, array de pistas |
| DELETE | `/posters/:posterId/leads/:leadId` | Creador del cartel o administrador | 200, confirmación de eliminación |

Antes de eliminar una pista se comprueba que pertenece al cartel indicado en la URL.

La comprobación de buzón abierto se realiza en el servidor antes de guardar una pista.

### 6.4. Usuarios

| Método | Ruta | Acceso | Respuesta correcta |
|---|---|---|---|
| GET | `/users` | Administrador | 200, usuarios activos y desactivados |
| PATCH | `/users/:userId/status` | Administrador | 200, confirmación y datos del usuario actualizado |

El cambio de estado recibe un booleano:

```json
{
  "isActive": true
}
```

`true` activa y `false` desactiva. Repetir la petición mantiene el estado solicitado; no lo alterna automáticamente.

### 6.5. Códigos HTTP

| Código | Uso |
|---|---|
| 200 | Consulta, actualización o eliminación correcta |
| 201 | Creación de usuario, cartel o pista |
| 400 | Datos, identificadores o JSON no válidos |
| 401 | Falta de autenticación o credenciales/token no válidos |
| 403 | Falta de permisos, cuenta desactivada o buzón cerrado |
| 404 | Recurso no encontrado |
| 500 | Error interno inesperado |

### 6.6. Swagger

La documentación interactiva está disponible en `/docs`.

Se utiliza `swagger-jsdoc` para reunir la configuración y los archivos YAML, y `swagger-ui-express` para mostrar la interfaz.

Los archivos se agrupan por tema: estado, autenticación, carteles, pistas y usuarios.

El botón Authorize permite introducir el JWT para que Swagger lo envíe en las operaciones protegidas. Las peticiones se ejecutan contra la API real y pueden modificar MongoDB.

## 7. Testing

Se utiliza Vitest para ejecutar pruebas unitarias mediante:

```bash
npm test
```

Las pruebas no necesitan arrancar el servidor ni conectarse a MongoDB.

### 7.1. Validación de contraseñas

Se comprueba que:

- Una contraseña válida se acepta.
- Se rechazan contraseñas sin mayúscula.
- Se rechazan contraseñas sin número.
- Se rechazan contraseñas sin carácter especial.
- Se rechazan contraseñas demasiado cortas.
- Se rechazan valores que no son texto.

Estas pruebas comprueban una función propia de validación de manera independiente.

### 7.2. Autorización de administrador

Se simulan `req`, `res` y `next` para comprobar que:

- Un administrador puede continuar.
- Un usuario sin rol de administrador recibe 403.
- Una petición sin usuario recibe 401.

Se utiliza `vi.fn()` para registrar las llamadas a `next` y comprobar sus argumentos.

### 7.3. Permisos sobre carteles

Se prueba que:

- El administrador puede gestionar un cartel ajeno.
- El creador puede gestionar su propio cartel.
- Otro agente no puede gestionarlo.

Estas pruebas verifican la función de permisos sin acceder a datos reales.

### 7.4. Autenticación

Se simulan `jwt.verify` y `findUserById` para comprobar:

- Ausencia de token.
- Formato de autorización incorrecto.
- Token inválido.
- Token caducado.
- Cuenta inexistente.
- Cuenta desactivada.
- Cuenta activa y asignación de `req.user`.
- Acceso anónimo con autenticación opcional.
- Token válido con autenticación opcional.
- Rechazo de token inválido con autenticación opcional.

Estas pruebas verifican cómo reacciona el middleware a los resultados simulados. No prueban la firma criptográfica real ni la conexión con MongoDB.

### 7.5. Comprobaciones manuales

Además de las pruebas unitarias, durante el desarrollo se probaron peticiones a la API para comprobar:

- Que un agente no puede editar ni eliminar carteles ajenos.
- Que no puede eliminar pistas de carteles ajenos.
- Que el administrador puede cambiar el estado de cuentas.
- Que un agente normal no puede listar usuarios ni cambiar su estado.
- Que una cuenta desactivada no puede utilizar un token anterior.
- Que las respuestas públicas no incluyen pistas.
- Que los mensajes vacíos, formados por espacios o demasiado largos se rechazan.
- Que una pista válida se guarda correctamente.
- Que el detalle incluye pistas cuando se consulta con una sesión válida.

Se utilizó también Swagger para comprobar la documentación y ejecutar peticiones.

### 7.6. Alcance de las pruebas

Los tests cubren lógica de validación, permisos y comportamiento del middleware, superando los cuatro tests unitarios mínimos exigidos.

No constituyen una batería completa de integración HTTP ni de persistencia. Ese nivel de pruebas queda como mejora futura.

## 8. Retos y soluciones

### 8.1. Separar las responsabilidades

Uno de los retos fue entender qué debía hacer cada capa.

Se separaron las rutas, los controladores, los servicios y los modelos. También se distinguió la configuración de Express del arranque del servidor.

Esto permitió reutilizar servicios y revisar cada responsabilidad por separado.

### 8.2. Diferenciar autenticación y autorización

Tener un token válido no significa poder modificar cualquier recurso.

La autenticación identifica al usuario. La autorización comprueba su rol o su relación con el cartel.

Esta diferencia se resolvió utilizando el middleware de autenticación, `requireAdmin` y una función específica de permisos sobre carteles.

### 8.3. Evitar exponer las pistas

El detalle del cartel debía ser público, pero las pistas debían quedar reservadas a usuarios autenticados.

Se incorporó autenticación opcional y se excluyó `leads` en las consultas públicas. La consulta de pistas solo se ejecuta cuando existe un usuario autenticado.

### 8.4. Evitar respuestas duplicadas

Durante la implementación se detectó que llamar a `next()` o enviar una respuesta no termina automáticamente la ejecución de una función.

Se añadieron retornos en los puntos donde había que detener el flujo, evitando continuar hacia otra autenticación o intentar enviar dos respuestas.

### 8.5. Gestionar cuentas desactivadas

Inicialmente existía una operación específica para desactivar usuarios. Después se necesitó reactivarlos.

Se sustituyó por una ruta que recibe el estado deseado en `isActive`. También se añadió el listado de usuarios para que el administrador pudiera localizar cuentas activas y desactivadas.

La autenticación consulta el estado actual de la cuenta para bloquear también tokens emitidos antes de la desactivación.

### 8.6. Validar actualizaciones

Las actualizaciones mediante Mongoose necesitan activar las validaciones correspondientes con `runValidators: true`.

También se sustituyó la opción obsoleta `new: true` por `returnDocument: "after"` para obtener el documento actualizado sin el aviso mostrado por la versión utilizada.

### 8.7. Documentar con Swagger

Fue necesario distinguir entre la documentación y la implementación.

Los YAML describen los endpoints, pero no crean rutas ni aplican validaciones. Swagger utiliza esa descripción para mostrar un manual interactivo y enviar peticiones reales.

Se siguió la organización del proyecto de referencia Bugpedia: configuración en JavaScript y documentación separada en YAML.

Durante la instalación se revisó `npm audit`. La versión instalada inicialmente de `swagger-jsdoc` introducía dependencias con avisos de seguridad. Se fijó la versión 6.2.8 y el audit realizado después devolvió cero vulnerabilidades conocidas, aunque permanecieron avisos de paquetes obsoletos.

### 8.8. Controlar el alcance

Se comenzó una interfaz con EJS, pero su desarrollo añadía trabajo de sesión, formularios y navegación que no era obligatorio.

Se guardó el avance en una rama independiente y se volvió a priorizar la API, Swagger, el README y la memoria.

Esta decisión permitió mantener separados los requisitos de entrega y las ampliaciones.

## 9. Mejoras futuras

### Funcionalidades

- Añadir filtros por nombre y estado mediante query params.
- Incorporar ordenación por recompensa, fecha o nombre.
- Añadir paginación del listado.
- Completar las vistas EJS de agentes y administración.

### Modelo de datos

- Trasladar las pistas a una colección independiente si aumenta su volumen.
- Utilizar populate cuando se necesiten datos del creador.
- Sustituir la configuración fija de placas por un sistema de gestión de invitaciones o altas autorizadas.

### Seguridad y robustez

- Limitar intentos de login y envíos de pistas para reducir abusos.
- Incorporar recuperación de acceso y procedimientos de administración de cuentas.
- Revisar la política de contraseñas, incluyendo un límite máximo compatible con bcrypt.
- Revisar los casos de concurrencia y el tratamiento de errores de índices únicos.
- Ampliar la validación de configuración al arrancar la aplicación.

Estas mejoras se plantean como ampliaciones. La versión entregada se centra en los fundamentos del backend y mantiene las vistas en una rama de desarrollo independiente.