# Receta para crear una API backend
## Node.js + Express + MongoDB

El objetivo es construir una API pequeña y sólida, incorporando cada
pieza cuando haga falta y comprobando su funcionamiento antes de avanzar.

---

## Paso 0. Definir qué vamos a construir

Antes de programar:

1. Explicar qué problema resuelve la aplicación.
2. Definir sus funcionalidades mínimas.
3. Identificar las entidades y sus campos.
4. Decidir qué datos se embeben y cuáles se referencian.
5. Definir roles y permisos.
6. Escribir los flujos principales: registro, login y operaciones.
7. Preparar una primera tabla de endpoints.

Guardar estas decisiones en `docs/`.

El diseño es una referencia inicial: se actualiza cuando cambia el
alcance. Las ampliaciones se separan de los requisitos mínimos.

**En Wanted:** usuarios y carteles en colecciones independientes;
pistas embebidas dentro del cartel.

---

## Paso 1. Preparar el repositorio

1. Crear el repositorio y clonarlo.
2. Preparar `.gitignore` antes de añadir secretos o dependencias.
3. Crear la rama de desarrollo.
4. Guardar la documentación inicial.
5. Trabajar cada bloque en una rama descriptiva.

No versionar `.env` ni `node_modules`.
Sí versionar `package.json`, `package-lock.json` y `.env.example`.

### Convenciones de commits

| Prefijo | Uso |
|---|---|
| chore | Configuración y mantenimiento |
| feat | Funcionalidad nueva |
| fix | Corrección de errores |
| refactor | Reorganización sin cambiar el comportamiento |
| test | Pruebas |
| docs | Documentación |

Hacer commits por avances comprobados, con mensajes como:
`feat: añadir creación de carteles`.

---

## Paso 2. Levantar un servidor mínimo

1. Inicializar el proyecto con npm.
2. Instalar Express.
3. Configurar módulos ES.
4. Preparar los scripts de arranque:
   - `start`: ejecución normal.
   - `dev`: ejecución con `node --watch`.
5. Crear una aplicación Express.
6. Añadir una ruta de estado, como `GET /health`.
7. Arrancar el servidor y comprobar su respuesta.

Primero demostrar que el servidor funciona; después añadir configuración
y persistencia.

---

## Paso 3. Configurar las variables de entorno

1. Instalar y cargar dotenv.
2. Crear `.env` para los valores locales.
3. Crear `.env.example` con las variables necesarias, sin secretos reales.
4. Obtener el puerto desde el entorno, con un valor predeterminado.

Cargar el entorno desde el punto de entrada antes de utilizar sus valores.

**En Wanted:** se utilizó `import "dotenv/config"` en `startServer.js`.

Las nuevas variables se incorporan cuando aparece su funcionalidad:
MongoDB al conectar la base de datos y JWT al implementar autenticación.

---

## Paso 4. Preparar MongoDB

1. Crear un servicio MongoDB en Docker Compose.
2. Configurar un volumen persistente.
3. Limitar la publicación del puerto a la interfaz local durante desarrollo.
4. Instalar Mongoose.
5. Añadir `MONGO_URI` a `.env` y `.env.example`.
6. Crear una función de conexión dentro de `src/config`.
7. Esperar a que conecte antes de poner el servidor a escuchar.

Comprobar que MongoDB está disponible y que la aplicación arranca.

Docker Compose puede ejecutar solo la base de datos; no es obligatorio
meter también la aplicación Node.js en un contenedor.

---

## Paso 5. Separar configuración y arranque

Antes de que el archivo del servidor crezca, separar:

### `serverApp.js`

- Crear la instancia de Express.
- Configurar lectura de JSON.
- Montar routers.
- Registrar middlewares.
- Exportar la aplicación.

### `startServer.js`

- Cargar las variables de entorno.
- Conectar con MongoDB.
- Obtener el puerto.
- Arrancar la escucha.

Esta separación permite importar la aplicación sin arrancar el servidor.

No crear todas las carpetas vacías de antemano: añadir cada capa cuando
se empiece a utilizar.

---

## Paso 6. Construir el primer recurso

Empezar por el recurso principal de la aplicación.

### 6.1. Modelo

Definir el esquema con sus reglas:

- Tipos.
- Campos obligatorios.
- Límites de longitud y valores.
- Enumeraciones.
- Valores predeterminados.
- Referencias y subdocumentos.
- Fechas automáticas cuando sean necesarias.

Las validaciones básicas se añaden desde el principio.

### 6.2. Primera operación completa

Construir un recorrido pequeño:

`modelo → servicio → controlador → ruta`

Por ejemplo:

1. El servicio consulta todos los documentos.
2. El controlador devuelve el resultado como JSON.
3. El router conecta el controlador con un GET.
4. La aplicación monta el router.

### 6.3. Ampliar el CRUD

Añadir las operaciones una a una:

1. Listar.
2. Consultar por identificador.
3. Crear.
4. Editar.
5. Eliminar.

Probar cada operación antes de añadir la siguiente.

Si todavía no existe autenticación, considerar provisionales las
operaciones que después requerirán protección.

---

## Paso 7. Unificar errores y validaciones

Al aparecer los primeros casos de error del CRUD:

1. Crear un manejador centralizado.
2. Distinguir datos inválidos, falta de autenticación, falta de permisos
   y recursos inexistentes.
3. Gestionar errores de validación de Mongoose.
4. Gestionar JSON mal formado.
5. Validar identificadores antes de consultar.
6. Devolver mensajes genéricos para errores inesperados.
7. Añadir una respuesta para rutas inexistentes.
8. Revisar los fallos de conexión y arranque.

### Códigos habituales

| Código | Uso |
|---|---|
| 200 | Operación correcta |
| 201 | Recurso creado |
| 400 | Petición o datos no válidos |
| 401 | Falta de autenticación válida |
| 403 | Acción no permitida |
| 404 | Recurso no encontrado |
| 500 | Error interno inesperado |

Usar retornos cuando haya que terminar la función.
`next()` no detiene por sí solo su ejecución.

En actualizaciones de Mongoose, activar las validaciones y pedir el
documento actualizado cuando sea necesario.

---

## Paso 8. Incorporar usuarios y autenticación

### 8.1. Modelo de usuario

Definir los datos de la cuenta, el hash de contraseña, el rol y,
si lo necesita la aplicación, su estado activo o desactivado.

### 8.2. Registro

1. Validar los datos recibidos.
2. Comprobar las reglas de alta y duplicados.
3. Validar la contraseña con una función propia.
4. Generar el hash con bcrypt.
5. Guardar únicamente los campos permitidos.
6. Devolver los datos públicos del usuario.

No permitir que el cliente elija libremente un rol privilegiado.

**En Wanted:** el alta requiere una placa autorizada libre y su rol
se obtiene de la configuración de placas.

### 8.3. Login

1. Validar las credenciales.
2. Buscar la cuenta.
3. Comparar la contraseña con el hash.
4. Comprobar que la cuenta puede acceder.
5. Generar un JWT con duración limitada.
6. Devolver el token y los datos públicos del usuario.

Configurar clave, algoritmo y duración mediante variables de entorno.

### 8.4. Middleware de autenticación

1. Leer la cabecera Authorization.
2. Comprobar el formato Bearer.
3. Verificar el JWT.
4. Consultar la cuenta si se necesita comprobar su estado o rol actual.
5. Establecer `req.user`.
6. Continuar o enviar el error correspondiente.

No devolver contraseñas ni hashes en las respuestas.

---

## Paso 9. Aplicar autorización

Una vez que sabemos quién hace la petición:

1. Proteger las operaciones privadas.
2. Crear un middleware para las rutas exclusivas de administrador.
3. Comprobar la propiedad del recurso antes de editar o eliminar.
4. Permitir las excepciones del administrador.
5. Asignar el creador desde `req.user`.
6. Limitar los campos que se pueden actualizar.

Probar tanto las acciones permitidas como las rechazadas.

**En Wanted:** el creador y el administrador pueden gestionar el cartel.
Un agente ajeno recibe 403.

---

## Paso 10. Añadir entidades relacionadas

Cuando el recurso principal y sus permisos funcionan:

1. Incorporar las entidades secundarias.
2. Aplicar la decisión de embeber o referenciar.
3. Validar sus campos.
4. Crear servicios, controladores y rutas.
5. Comprobar que pertenecen al recurso indicado.
6. Aplicar sus reglas de acceso y negocio.

**En Wanted:**

- Las pistas se guardan dentro del cartel.
- Su envío es público si el buzón está abierto.
- Su consulta exige autenticación.
- Su eliminación exige ser creador del cartel o administrador.

Usar populate cuando se necesiten datos del documento referenciado,
no solo por haber declarado una referencia.

---

## Paso 11. Resolver necesidades de acceso y administración

Añadir estas piezas cuando las funcionalidades anteriores las requieran.

### Autenticación opcional

Si una ruta es pública pero ofrece información adicional con sesión:

1. Continuar sin usuario cuando no llega token.
2. Verificarlo cuando sí llega.
3. Decidir en el controlador qué información devolver.

No interpretar un token inválido como un usuario autenticado.

### Gestión de cuentas

Si se permite desactivar usuarios:

1. Ofrecer al administrador una forma de localizarlos.
2. Permitir establecer explícitamente su estado.
3. Comprobar el estado en la autenticación.
4. Definir qué ocurre con sus recursos y su identificador de registro.

**En Wanted:** se añadió listado de usuarios y un PATCH que recibe
`isActive: true` o `isActive: false`.

Es preferible establecer el estado deseado a alternarlo automáticamente:
repetir una petición no debería deshacer el cambio.

---

## Paso 12. Consolidar las pruebas

Las pruebas se incorporan durante el desarrollo.
Este paso reúne lo pendiente antes de documentar y entregar.

### Tests unitarios

Empezar por lo que no necesita base de datos:

- Funciones de validación.
- Funciones de permisos.
- Middleware de roles.

Después, si aporta valor, simular dependencias para probar autenticación
y otros comportamientos.

### Comprobaciones manuales

Probar los recorridos reales:

- Registro y login.
- Operaciones del recurso principal.
- Permisos de propietario y administrador.
- Accesos anónimos y autenticados.
- Datos inválidos.
- Recursos inexistentes.
- Relaciones entre recursos.
- Persistencia.

Distinguir en la documentación qué se ha probado automáticamente y qué
se ha comprobado a mano.

No añadir tests repetitivos solo para aumentar su número.

---

## Paso 13. Documentar la API con Swagger

Cuando las rutas y respuestas estén suficientemente estables:

1. Instalar las herramientas de Swagger.
2. Crear la configuración general.
3. Describir endpoints en YAML agrupados por tema.
4. Documentar parámetros y cuerpos.
5. Documentar respuestas y códigos de error.
6. Definir los esquemas reutilizables.
7. Configurar Bearer JWT para las rutas protegidas.
8. Publicar la interfaz en una ruta como `/docs`.
9. Probar las peticiones desde esa interfaz.

### Organización utilizada en Wanted

- `src/config/swagger.js`: configuración.
- `src/docs/health.yaml`: estado.
- `src/docs/auth.yaml`: registro y login.
- `src/docs/posters.yaml`: carteles.
- `src/docs/leads.yaml`: pistas.
- `src/docs/users.yaml`: usuarios.

Swagger describe la API y permite utilizarla.
No sustituye sus validaciones, permisos ni tests.

Las peticiones ejecutadas desde Swagger son reales.

---

## Paso 14. Completar la documentación del proyecto

### README

Explicar cómo utilizar el proyecto:

1. Requisitos.
2. Instalación.
3. Variables de entorno.
4. Arranque de la base de datos.
5. Arranque de la aplicación.
6. Ejecución de tests.
7. Autenticación y datos necesarios para probar.
8. Acceso a Swagger.
9. Enlace a la memoria.

### Memoria

Explicar qué se ha construido y por qué:

1. Descripción de la API.
2. Elección de MongoDB y alternativa con SQL.
3. Modelo de datos y decisiones de embebido o referencia.
4. Arquitectura.
5. Seguridad.
6. Endpoints.
7. Testing.
8. Retos y soluciones.
9. Mejoras futuras.

### Documentación adicional

- Añadir JSDoc donde ayude a comprender el código.
- Exportar una colección de peticiones si se requiere o aporta valor.
- Actualizar la documentación inicial que ya no refleje el resultado.

No presentar como terminadas las funcionalidades solo previstas
o iniciadas en otra rama.

---

## Paso 15. Verificar desde una instalación limpia

Antes de entregar:

1. Obtener una copia limpia de la versión que se entregará.
2. Instalar dependencias con el lockfile.
3. Crear `.env` siguiendo el ejemplo.
4. Configurar una clave propia para JWT.
5. Arrancar MongoDB.
6. Arrancar la API siguiendo únicamente el README.
7. Ejecutar los tests.
8. Comprobar estado, documentación y recorridos principales.
9. Revisar las dependencias y sus avisos.
10. Comprobar que no se versionan secretos ni node_modules.

Si algún paso exige información no escrita, completar el README.

---

## Paso 16. Cerrar la entrega en Git

1. Revisar los cambios y guardarlos en commits.
2. Integrar las ramas que forman parte de la entrega en desarrollo.
3. Resolver conflictos y comprobar el resultado.
4. Integrar la versión de entrega en main.
5. Subir los cambios a GitHub.
6. Comprobar que GitHub muestra código y documentación finales.
7. Entregar el enlace solicitado.

Mantener las ampliaciones incompletas en ramas separadas.

---

## Paso 17. Ampliar después de cerrar lo esencial

Solo cuando los requisitos y la documentación estén resueltos:

- Filtros y búsquedas.
- Ordenación y paginación.
- Vistas.
- Más pruebas de integración.
- Automatización de tests.
- Controles adicionales contra abuso.
- Otras funcionalidades del dominio.

Si el briefing exige alguno de estos puntos, incorporarlo antes del cierre
y dejar de tratarlo como una ampliación.