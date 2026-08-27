# API Facturas - Ejemplos curl

# Crear factura (borrador)
curl -X POST http://localhost:3000/api/invoices \
  -H "Content-Type: application/json" \
  -d '{"nit": "123456789", "base": 1000.00, "iva": 210.00}'

# Listar todas las facturas
curl http://localhost:3000/api/invoices

# Filtrar por status draft
curl "http://localhost:3000/api/invoices?status=draft"

# Filtrar por status final
curl "http://localhost:3000/api/invoices?status=final"

# Obtener factura por ID
curl http://localhost:3000/api/invoices/1

# Confirmar factura (cambia a definitivo y asigna número)
curl -X PATCH http://localhost:3000/api/invoices/1/confirm

# Eliminar factura (solo borradores)
curl -X DELETE http://localhost:3000/api/invoices/1
