# Evidencias de sistema: Fase 3

Aplicación NodoIA (repositorio [NodoIA-Fe](https://github.com/M-ADesigner/NodoIA-Fe), rama `main`, commit `0a6abf7`).

**Entorno de estas evidencias (28-11-2026):** ejecución local del build de producción, con PostgreSQL temporal y datos de ejemplo. No corresponden al despliegue en Railway. Los usuarios, artículos y fuentes que aparecen son ficticios.

## Resultados

| Verificación | Resultado | Archivo |
|---|---|---|
| Pruebas de lógica (`npm test`) | 9 de 9 correctas | `pruebas/npm_test.txt` |
| Lint y build de producción | Sin errores | `pruebas/lint_y_build.txt` |
| Comprobaciones de extremo a extremo (Playwright) | 14 de 14 correctas | `pruebas/e2e_resultado.txt`, `pruebas/e2e.mjs` |

## Capturas y objetivo que respaldan

| Captura | Muestra | Objetivo específico |
|---|---|---|
| `01_inicio.png` | Inicio del sitio público | 5. Publicación pública |
| `02_listado_filtro.png` | Listado filtrado por categoría | 5 |
| `03_detalle_fuentes.png`, `03b_detalle_completo.png` | Detalle publicado y sus fuentes | 5 y 1 |
| `04_login.png`, `05_recuperar.png` | Acceso y recuperación de contraseña | 4 |
| `06_contenido_autor.png` | Panel de contenido del autor | 4 |
| `07_editor_fuentes.png` | Creación de artículo con fuentes | 1 y 4 |
| `08_cola_revision.png` | Cola de revisión | 3 |
| `09_devolver_con_motivo.png` | Devolución con motivo obligatorio | 3 |
| `10_publicar_historial.png` | Publicación con historial | 3 |
| `11_motivo_devolucion.png` | Motivo visible para el autor | 3 |
| `12_administracion.png` | Gestión de usuarios y roles | 4 |

El objetivo 2 (asistencia con inteligencia artificial) está pendiente: existe la interfaz `src/lib/ai/client.ts`, sin proveedor conectado.
