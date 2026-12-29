# Roadmap del proyecto Poketo

Guía viva de desarrollo. Los objetivos se detallarán y dividirán en tareas al definir sus requisitos. Consultar este archivo antes de trabajar y actualizarlo en el mismo commit que los cambios. Los estados describen la evidencia del repositorio; la base de datos y los entornos desplegados deben verificarse por separado.

## Estado actual · 2026-12-28

| Objetivo | Estado | Evidencia y trabajo pendiente |
| --- | --- | --- |
| 1. Retirar productos de ejemplo de Medusa | Pendiente | El seed inicial todavía crea cuatro productos de ropa y usa imágenes de Medusa. `apps/backend/src/scripts/seed-demo-products.ts` genera otros 50 y usa imágenes de ejemplo. El seed de catálogo asigna tres de esos productos a las raíces nuevas. El storefront sigue mostrando colecciones y productos del backend. No se encontraron archivos SQL de fixtures versionados. Identificar registros existentes y sus enlaces antes de retirarlos en desarrollo; eliminar referencias de seeds, imágenes y cualquier SQL externo que los cargue. Verificar que la portada y los listados no recuperen esos productos. |
| 2. Productos de prueba con imágenes en cada categoría | En progreso | Existe la taxonomía nativa y un seed idempotente; actualmente se asignan tres productos de ropa a `gifts`, `up-to-4` y `preschoolers`. No hay un catálogo de prueba propio con imágenes para todas las categorías. Definir ejemplos adecuados, crear imágenes y asignaciones por handle, y verificar cobertura y visibilidad por categoría. |
| 3. Internacionalización de todo el sitio | En progreso | Next Intl dispone de mensajes EN, CS, ES y DE y selección mediante cookies. Las categorías se traducen en el storefront por handle, con respaldo al nombre inglés del backend. Hay textos fijos en el footer y las filas de productos, y la traducción de datos de producto y colecciones del backend no está resuelta aquí. Auditar textos de interfaz, contenido comercial y mensajes de error; definir traducciones en Medusa y verificar cambio de idioma de extremo a extremo. |
| 4. Despliegue en Hetzner | Pendiente | No se encontró configuración de despliegue de Hetzner versionada. El README describe Medusa Cloud como opción inicial. Definir infraestructura, dominio, TLS, variables, PostgreSQL, almacenamiento de imágenes, copias, observabilidad y procedimiento de despliegue y recuperación. Verificar un entorno de prueba antes del lanzamiento. |
| 5. Probar pagos con Stripe | En progreso | El checkout incluye Stripe.js, componentes de pago y una ruta de retorno. La configuración del backend no registra un proveedor Stripe explícito y el seed de región usa `pp_system_default`. Falta configurar el proveedor en modo de prueba y verificar pago aprobado, rechazado, autenticación adicional y eventos/webhooks hasta el pedido. No hay evidencia aquí de una prueba de pago completada. |

## Criterios de seguimiento

- **Pendiente:** sin implementación específica identificada. **En progreso:** hay piezas implementadas y quedan requisitos o verificaciones. **Completado:** criterios acordados y evidencia de verificación registrada.
- Para cada objetivo, registrar cambios, alcance del entorno y verificaciones realizadas. No incluir secretos ni datos de clientes.
- Las eliminaciones de productos y las pruebas de pagos deben realizarse en un entorno autorizado de desarrollo o prueba. Revisar asociaciones antes de borrar datos.

## Registro de revisiones

### 2026-12-28 — Línea base documental

Revisión del código versionado: seeds de backend, taxonomía, componentes del storefront, mensajes de idioma, configuración de Medusa y checkout. Se identificaron los pendientes de la tabla. No se consultó la base de datos ni se verificaron un despliegue en Hetzner o una transacción Stripe durante esta revisión.
