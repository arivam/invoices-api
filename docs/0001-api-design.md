# API REST - Gestión de Facturas

## Necesidades

1. **Crear factura**: Guardar factura con NIT del cliente e importe (base + IVA)
2. **Numeración correlativa**: Prefijo + secuencia (BT001, BT002, ...)
3. **Gestión de estados**: Borrador → Definitivo
   - Solo se puede eliminar en estado borrador
   - Al pasar a definitivo se asigna el número correlativo siguiente

## Modelo de Datos

### Invoice

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | Integer | Identificador único (secuencial) |
| factura | String | Número correlativo con prefijo (ej: BT001). Se asigna al pasar a definitivo |
| nit | String | NIT del cliente |
| base | Decimal | Base imponible |
| iva | Decimal | IVA (21%) |
| total | Decimal | Base + IVA |
| status | Enum | `draft` \| `final` |
| created_at | DateTime | Fecha de creación |
| updated_at | DateTime | Última actualización |

> La factura se guarda inicialmente como borrador sin número.
> Solo al confirmar (`final`) se asigna el número correlativo y queda inmutable.

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/invoices` | Crear factura (borrador) |
| `GET` | `/api/invoices` | Listar facturas |
| `GET` | `/api/invoices/:id` | Obtener factura por ID |
| `PATCH` | `/api/invoices/:id/confirm` | Confirmar factura (asigna número) |
| `DELETE` | `/api/invoices/:id` | Eliminar factura (solo borrador) |

## Flujo

```
POST /api/invoices          → Crea factura (borrador, sin número)
DELETE /api/invoices/:id    → Solo si status = draft
PATCH /api/invoices/:id/confirm → status = final, asigna número correlativo
GET /api/invoices/:id       → Muestra factura con número asignado
```

## Validaciones

- No se puede eliminar una factura en estado `final`
- No se puede modificar una factura en estado `final`
- El número correlativo es irreversible una vez asignado
- `base` e `iva` deben ser positivos
- `total` se calcula automáticamente (base + iva)
- `nit` es obligatorio

---

## Request & Response

### POST /api/invoices

**Request:**
```json
{
  "nit": "123456789",
  "base": 1000.00,
  "iva": 210.00
}
```

**Response 201:**
```json
{
  "id": 1,
  "factura": null,
  "nit": "123456789",
  "base": 1000.00,
  "iva": 210.00,
  "total": 1210.00,
  "status": "draft",
  "created_at": "2026-08-25T10:30:00Z",
  "updated_at": "2026-08-25T10:30:00Z"
}
```

**Error 400 - Campos requeridos:**
```json
{
  "error": "nit, base e iva son campos obligatorios"
}
```

---

### GET /api/invoices

**Response 200:**
```json
[
  {
    "id": 1,
    "factura": "BT001",
    "nit": "123456789",
    "base": 1000.00,
    "iva": 210.00,
    "total": 1210.00,
    "status": "final",
    "created_at": "2026-08-25T10:30:00Z",
    "updated_at": "2026-08-25T10:35:00Z"
  },
  {
    "id": 2,
    "factura": null,
    "nit": "987654321",
    "base": 500.00,
    "iva": 105.00,
    "total": 605.00,
    "status": "draft",
    "created_at": "2026-08-25T11:00:00Z",
    "updated_at": "2026-08-25T11:00:00Z"
  }
]
```

---

### GET /api/invoices/:id

**Response 200:**
```json
{
  "id": 1,
  "factura": "BT001",
  "nit": "123456789",
  "base": 1000.00,
  "iva": 210.00,
  "total": 1210.00,
  "status": "final",
  "created_at": "2026-08-25T10:30:00Z",
  "updated_at": "2026-08-25T10:35:00Z"
}
```

**Error 404 - Factura no encontrada:**
```json
{
  "error": "Factura no encontrada"
}
```

---

### PATCH /api/invoices/:id/confirm

**Response 200:**
```json
{
  "id": 1,
  "factura": "BT001",
  "nit": "123456789",
  "base": 1000.00,
  "iva": 210.00,
  "total": 1210.00,
  "status": "final",
  "created_at": "2026-08-25T10:30:00Z",
  "updated_at": "2026-08-25T10:35:00Z"
}
```

**Error 400 - Ya está confirmada:**
```json
{
  "error": "La factura ya está en estado final"
}
```

---

### DELETE /api/invoices/:id

**Response 200:**
```json
{
  "message": "Factura eliminada"
}
```

**Error 400 - Factura confirmada:**
```json
{
  "error": "No se puede eliminar una factura en estado final"
}
```

**Error 404 - Factura no encontrada:**
```json
{
  "error": "Factura no encontrada"
}
```
