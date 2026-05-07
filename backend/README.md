# Banco de Alimentos de Bolivia - Backend API

API REST con Node.js/Express y PostgreSQL para el Banco de Alimentos.

## Instalación

```bash
cd backend
npm install
```

## Configuración

Copia el archivo `.env.example` a `.env` y configura tus variables:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password
DB_NAME=banco_alimentos
```

## Crear base de datos

```bash
# Con psql
psql -U postgres -c "CREATE DATABASE banco_alimentos;"

# Luego ejecutar las migraciones
npm run migrate
```

## Ejecutar servidor

**Desarrollo:**
```bash
npm run dev
```

**Producción:**
```bash
npm start
```

El servidor estará disponible en `http://localhost:3000`

## Endpoints de la API

### Productos
- `GET /api/productos` - Obtener todos los productos
- `GET /api/productos/:id` - Obtener producto por ID
- `POST /api/productos` - Crear nuevo producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### Movimientos
- `GET /api/movimientos` - Obtener todos los movimientos
- `POST /api/movimientos` - Crear nuevo movimiento
- `GET /api/movimientos/producto/:producto_id` - Movimientos de un producto
- `GET /api/movimientos/stats/resumen` - Estadísticas de movimientos

### Alertas
- `GET /api/alertas` - Obtener todas las alertas
- `GET /api/alertas/no-resueltas` - Alertas sin resolver
- `POST /api/alertas` - Crear nueva alerta
- `PUT /api/alertas/:id/resolver` - Resolver alerta
- `GET /api/alertas/tipo/:tipo` - Alertas por tipo

### Comunidades
- `GET /api/comunidades` - Obtener todas las comunidades
- `POST /api/comunidades` - Crear nueva comunidad
- `GET /api/comunidades/estado/:estado` - Comunidades por estado
- `GET /api/comunidades/stats/distribucion` - Estadísticas de distribución

### Almacenes
- `GET /api/almacenes` - Obtener todos los almacenes
- `GET /api/almacenes/:id` - Obtener almacén por ID
- `PUT /api/almacenes/:id` - Actualizar ocupación
- `GET /api/almacenes/stats/resumen` - Estadísticas de almacenes

## Estructura del Proyecto

```
backend/
├── config/              # Configuración (BD)
├── controllers/         # Lógica de negocio
├── routes/             # Rutas API
├── database/           # Scripts SQL
├── scripts/            # Scripts auxiliares
├── server.js           # Servidor principal
├── package.json
├── .env.example
└── README.md
```

## Base de Datos

### Tablas:
- `productos` - Inventario de alimentos
- `movimientos` - Entradas/salidas
- `alertas` - Alertas de vencimiento/stock
- `almacenes` - Salas y almacenes
- `comunidades` - Comunidades beneficiarias
- `distribuciones` - Registros de distribuciones
- `usuarios` - Usuarios del sistema

## Ejemplos de uso

### Crear producto

```bash
curl -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "categoria": "Cereales",
    "nombre": "Arroz Blanco",
    "cantidad": 450,
    "unidad": "kg",
    "fecha_vencimiento": "2025-05-15",
    "precio_unitario": 5.50,
    "proveedor": "Arrocera San Buenaventura",
    "descripcion": "Arroz blanco pulido"
  }'
```

### Registrar movimiento

```bash
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{
    "producto_id": 1,
    "tipo": "entrada",
    "cantidad": 200,
    "unidad": "kg",
    "motivo": "Donación Fundación Caritas",
    "usuario_id": 1
  }'
```

## Notas

- La base de datos se inicializa automáticamente con tablas y datos de ejemplo
- Los campos timestamp se actualizan automáticamente
- Se usan índices para optimizar búsquedas
- Implementar autenticación según necesidades
