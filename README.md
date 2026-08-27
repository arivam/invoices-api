# API Gestión de Facturas

API REST para crear, consultar y gestionar facturas con numeración correlativa.

## Funcionalidad

- Crear facturas en estado borrador (`draft`)
- Confirmar facturas (asigna número correlativo `BT001`, `BT002`, etc.)
- Listar facturas con filtro por estado
- Obtener factura por ID
- Eliminar facturas (solo borradores)

### Modelo de Factura

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | number | ID secuencial |
| `factura` | string \| null | Número correlativo (se asigna al confirmar) |
| `nit` | string | NIT del cliente |
| `base` | number | Base imponible |
| `iva` | number | IVA |
| `total` | number | Base + IVA (calculado) |
| `status` | draft \| final | Estado de la factura |
| `created_at` | string | Fecha de creación |
| `updated_at` | string | Última actualización |

## Arquitectura

```
src/
├── app.ts                          # Configuración de Express
├── index.ts                        # Punto de entrada
├── config.ts                       # Variables de ambiente
├── controllers/
│   └── invoices.ts                 # Controlador HTTP
├── routes/
│   └── invoices.ts                 # Definición de rutas
├── use-cases/
│   ├── create-invoice.ts           # Crear factura
│   ├── list-invoices.ts            # Listar facturas
│   ├── get-invoice.ts              # Obtener factura
│   ├── confirm-invoice.ts          # Confirmar factura
│   └── delete-invoice.ts           # Eliminar factura
├── repositories/
│   ├── index.ts                    # Factory de repositorios
│   ├── invoices.ts                 # Repositorio Map (memoria)
│   └── postgres-invoices.ts        # Repositorio PostgreSQL
├── infraestructure/
│   ├── database.ts                 # Conexión PostgreSQL
│   ├── migrator.ts                 # Migraciones
│   └── sql/
│       └── 001_create_invoices_table.sql
├── middleware/
│   ├── auth.ts                     # Autenticación
│   └── request-logger.ts           # Logger de requests
├── types/
│   ├── invoice.ts                  # Interfaces
│   └── errors.ts                   # Clases de error
└── scripts/
    └── db.ts                       # Scripts de BD
```

### Patrón Clean Architecture

```
Request → Router → Controller → Use Case → Repository → DB
```

- **Router**: Define las rutas HTTP
- **Controller**: Valida input, llama use cases, retorna respuesta
- **Use Case**: Contiene la lógica de negocio
- **Repository**: Acceso a datos (abstracto)

## Repositorios

La API soporta dos tipos de repositorio configurable via `REPOSITORY_TYPE`:

| Tipo | Descripción |
|------|-------------|
| `map` | En memoria (desarrollo/testing) |
| `postgres` | PostgreSQL (producción) |

```typescript
// src/config.ts
get repositoryType() {
  return process.env.REPOSITORY_TYPE || 'map';
}
```

### Interfaz Única

```typescript
interface InvoiceRepository {
  findAll(): Promise<Invoice[]>;
  findById(id: number): Promise<Invoice | undefined>;
  save(invoice: Invoice): Promise<Invoice>;
  update(invoice: Invoice): Promise<Invoice>;
  delete(id: number): Promise<boolean>;
  getNextId(): Promise<number>;
  clear(): Promise<void>;
}
```

Ambos repositorios implementan la misma interfaz. El `MapInvoiceRepository` retorna promises resueltas inmediatamente, mientras que `PostgresInvoiceRepository` opera sobre la base de datos.

### Factory

```typescript
// src/repositories/index.ts
export const initRepository = async (): Promise<void> => {
  if (config.repositoryType === 'postgres') {
    await connectDB();
    repository = PostgresInvoiceRepository;
  } else {
    repository = MapInvoiceRepository;
  }
};

export const getRepository = (): InvoiceRepository => {
  if (!repository) throw new Error('Repositorio no inicializado');
  return repository;
};
```

## Variables de Ambiente

Todas las variables se leen desde `src/config.ts`:

| Variable | Default | Descripción |
|----------|---------|-------------|
| `REPOSITORY_TYPE` | `map` | Tipo de repositorio (`map` o `postgres`) |
| `INVOICE_PREFIX` | `BT` | Prefijo para números de factura |
| `INVOICE_COUNTER` | `1` | Contador inicial |
| `API_TOKEN` | `test-token-123` | Token de autenticación |
| `DB_HOST` | `localhost` | Host de PostgreSQL |
| `DB_PORT` | `5432` | Puerto de PostgreSQL |
| `DB_USER` | `postgres` | Usuario de PostgreSQL |
| `DB_PASSWORD` | `postgres` | Contraseña de PostgreSQL |
| `DB_NAME` | `invoices_db` | Nombre de la base de datos |

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/invoices` | Crear factura (borrador) |
| `GET` | `/api/invoices` | Listar facturas |
| `GET` | `/api/invoices/:id` | Obtener factura |
| `PATCH` | `/api/invoices/:id/confirm` | Confirmar factura |
| `DELETE` | `/api/invoices/:id` | Eliminar factura |
| `GET` | `/api/test` | Health check |

### Ejemplos curl

```bash
# Crear factura
curl -X POST http://localhost:3000/api/invoices \
  -H "Content-Type: application/json" \
  -d '{"nit": "123456789", "base": 1000.00, "iva": 210.00}'

# Listar todas
curl http://localhost:3000/api/invoices

# Filtrar por estado
curl "http://localhost:3000/api/invoices?status=draft"

# Obtener por ID
curl http://localhost:3000/api/invoices/1

# Confirmar (asigna número BT001)
curl -X PATCH http://localhost:3000/api/invoices/1/confirm

# Eliminar (solo borradores)
curl -X DELETE http://localhost:3000/api/invoices/1
```

## OpenAPI

Especificación completa en `openapi.yaml`:

```bash
# Visualizar en Swagger UI
# Copiar el contenido de openapi.yaml en https://editor.swagger.io
```

## Metodología de Desarrollo

El desarrollo se realizó siguiendo **SDD + TDD**:

1. **Diseño** → Documento de diseño y OpenAPI
2. **Tests** → Pruebas antes de la implementación
3. **Código** → Implementación que cumple los tests

Documentación completa en `docs/0002-development-methodology.md`.

## Desarrollo

### Requisitos

- Node.js >= 24
- npm

### Instalación

```bash
npm install
```

### Iniciar servidor de desarrollo

```bash
npm run dev
```

### Variables de ambiente

Copiar `.env.example` a `.env` y configurar:

```bash
cp .env.example .env
```

## Testing

### Ejecutar tests

```bash
npm test
```

### Tests con watch

```bash
npm run test:watch
```

### Coverage

```bash
npm run test:coverage
```

### Estructura de tests

- `src/sum.test.ts` - Tests unitarios
- `src/auth.test.ts` - Tests de autenticación
- `src/invoices.test.ts` - Tests de integración API

## Docker

### Construir imagen

```bash
docker build -t invoices-api:x.y.x .
```

### Ejecutar contenedor

```bash
docker run -p 3000:3000 --env-file .env invoices-api
```

### Health check

El Dockerfile incluye un health check que consulta `/api/test`:

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/test', (r) => { process.exit(r.statusCode === 200 ? 0 : 1); }).on('error', () => process.exit(1))"
```

### Docker Compose (PostgreSQL)

```bash
# Levantar PostgreSQL
docker compose up -d

# Detener PostgreSQL
docker compose down

# Detener y eliminar datos
docker compose down -v
```

El archivo `docker-compose.yml` incluye:

- PostgreSQL 16 Alpine
- Migración automática del schema
- Puerto 5432
- Volume para persistencia de datos

## Base de Datos

### Migraciones

```bash
# Aplicar migraciones
npm run db:migrate

# Limpiar base de datos
npm run db:clean
```

### Schema

```sql
CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  factura VARCHAR(10),
  nit VARCHAR(20) NOT NULL,
  base DECIMAL(10,2) NOT NULL,
  iva DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Build

```bash
# Compilar TypeScript
npm run build

# Ejecutar versión compilada
npm start
```

## Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilar TypeScript |
| `npm start` | Ejecutar versión compilada |
| `npm test` | Ejecutar tests |
| `npm run test:watch` | Tests con watch |
| `npm run test:coverage` | Tests con coverage |
| `npm run db:migrate` | Aplicar migraciones |
| `npm run db:clean` | Limpiar base de datos |
