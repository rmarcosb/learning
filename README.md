# Encuesta Mariscal

Web app que recopila respuestas a una encuesta corta sobre polos premium Mariscal.

## Local

```bash
npm install
npm run dev
```

Abre http://localhost:3000 para la encuesta y http://localhost:3000/admin para el panel.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `ADMIN_PASSWORD` | Contraseña para acceder al panel `/admin`. |
| `KV_REST_API_URL` | Inyectada automáticamente al conectar Vercel KV. |
| `KV_REST_API_TOKEN` | Inyectada automáticamente al conectar Vercel KV. |

## Despliegue en Vercel

1. Sube este repo y conéctalo a Vercel (o usa `vercel deploy`).
2. En el dashboard del proyecto: **Storage → Create → KV**, conéctalo al proyecto. Las variables `KV_*` se agregan solas.
3. En **Settings → Environment Variables** agrega `ADMIN_PASSWORD` con la contraseña que quieras.
4. Re-despliega.

## Rutas

- `/` — Encuesta (3 preguntas, una por pantalla).
- `/admin` — Panel con resumen y tabla de respuestas (requiere contraseña).
- `POST /api/submit` — Guarda una respuesta.
- `GET /api/responses` — Devuelve todas las respuestas (header `Authorization: Bearer <ADMIN_PASSWORD>`).
