# Metodología de Desarrollo: SDD + TDD

## Enfoque

El desarrollo de esta API se realizó siguiendo las metodologías **Specification-Driven Development (SDD)** y **Test-Driven Development (TDD)**.

## Orden de Ejecución

```
1. Diseño (SDD)
   └─→ Documento de diseño: docs/0001-api-design.md
   └─→ Especificación OpenAPI: openapi.yaml

2. Pruebas (TDD)
   └─→ Tests de integración: src/invoices.test.ts
   └─→ Tests de autenticación: src/auth.test.ts
   └─→ Tests unitarios: src/sum.test.ts

3. Implementación
   └─→ Código de producción
```

## Specification-Driven Development (SDD)

Se creó primero el documento de diseño antes de cualquier línea de código:

1. **Modelo de datos**: Definición del esquema Invoice con todos los campos y tipos
2. **Endpoints**: Rutas HTTP, métodos y descripciones
3. **Validaciones**: Reglas de negocio (no eliminar facturas confirmadas, numeración correlativa)
4. **Flujo**: Sequencia de operaciones permitidas
5. **Request/Response**: Ejemplos concretos de cada endpoint

### Artefactos generados

| Archivo | Contenido |
|---------|-----------|
| `docs/0001-api-design.md` | Documento de diseño completo |
| `openapi.yaml` | Especificación OpenAPI 3.0.3 |

## Test-Driven Development (TDD)

Se escribieron las pruebas antes de implementar la lógica de negocio:

### Ciclo TDD aplicado

```
1. Red    → Escribir test que falla
2. Green  → Implementar código mínimo para pasar el test
3. Refactor → Mejorar código sin romper tests
```

### Estrategia de testing

| Nivel | Archivo | Cobertura |
|-------|---------|-----------|
| Unitario | `src/sum.test.ts` | Funciones puras |
| Integración | `src/invoices.test.ts` | Endpoints completos |
| Integración | `src/auth.test.ts` | Middleware de autenticación |

### Tests de integración

Los tests prueban la API completa desde HTTP hasta la respuesta:

```typescript
// Ejemplo: test de crear factura
it('should create a new invoice', async () => {
  const res = await request(app)
    .post('/api/invoices')
    .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

  expect(res.status).toBe(201);
  expect(res.body.nit).toBe('123456789');
  expect(res.body.total).toBe(1210.00);
  expect(res.body.status).toBe('draft');
});
```

### Cobertura de casos

- Happy path (operaciones exitosas)
- Validaciones de campos requeridos
- Estados inválidos (eliminar factura confirmada)
- Recursos no encontrados
- Autenticación (token válido/inválido)

## Beneficios del enfoque

1. **Diseño claro**: Todos los stakeholder entienden la API antes de implementar
2. **Documentación viva**: Los tests documentan el comportamiento esperado
3. **Refactor seguro**: Cambios de código validados por tests existentes
4. **Menos bugs**: Cada funcionalidad tiene su test antes de producirse
5. **API estable**: El contrato se define primero, la implementación después

## Verificación

```bash
# Ejecutar todos los tests
npm test

# Verificar cobertura
npm run test:coverage
```
