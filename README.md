# Soft-Inmobiliario

Plataforma SaaS multi-empresa para inmobiliarias de Loja (Ecuador): inventario de lotes, apartados,
equipo con roles, CRM de leads con WhatsApp y, próximamente, ventas, cuotas y cobranza.

**Estado:** v0.3.0 (Sprints 1–3) + Sprint 4 en curso · MVP objetivo: **22 de enero de 2027 (v1.0.0)**

## Qué hay hoy

| Módulo | Funciones |
|---|---|
| Cuentas | Registro, inicio y cierre de sesión; regreso a la página de origen |
| Empresas | Crear empresa (con RUC), varias empresas por usuario, aislamiento total entre empresas (RLS) |
| Equipo | Miembros con rol, invitaciones por enlace (WhatsApp), protección del último dueño |
| Inventario | Proyectos, manzanas y lotes; filtros, contadores, importación CSV |
| Estados del lote | Disponible → apartado → reservado → negociación → vendido → escriturado; apartado con vencimiento y liberación automática (pg_cron) |
| CRM | Clientes y leads, etapas del embudo, notas, vendedor asignado, consentimiento LOPDP, enlaces de WhatsApp |

## Stack
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 · Supabase (PostgreSQL 17, PostGIS,
RLS, pg_cron, Auth) · Zod · Vitest · pgTAP · pnpm 12 (monorepo) · GitHub Actions.

## Estructura
```
apps/web/              App Next.js
  src/app/             Rutas (solo composición de pantallas)
  src/modules/         Lógica por módulo: auth, nucleo, inventario, equipo, crm
  src/components/ui/   Componentes visuales genéricos
  src/lib/             Supabase, formato, números, WhatsApp, utilidades
supabase/migrations/   Migraciones SQL (solo hacia adelante)
supabase/tests/        Pruebas pgTAP (seguridad y reglas de negocio)
docs/changelog/        Qué cambió y por qué, por sprint
docs/conceptos/        Conceptos técnicos para estudiar, por sprint
```

## Puesta en marcha (Ubuntu)
```bash
pnpm install
pnpm db:start                 # Supabase local (Docker)
pnpm db:reset                 # aplica migraciones
cp apps/web/.env.example apps/web/.env.local   # pegar la Publishable key de `pnpm db:status`
pnpm dev:web                  # http://localhost:3000
```

## Comandos
| Comando | Qué hace |
|---|---|
| `pnpm dev:web` | Web en modo desarrollo |
| `pnpm build:web` / `pnpm lint:web` | Compilar / revisar estilo |
| `pnpm test:web` | Pruebas Vitest de la web |
| `pnpm db:start` / `db:stop` / `db:status` | Supabase local |
| `pnpm db:reset` | Reconstruir la base con todas las migraciones |
| `pnpm db:new <tema>` | Nueva migración |
| `pnpm db:types` | Regenerar tipos TypeScript desde la base |
| `pnpm db:test` | Pruebas pgTAP |

## Forma de trabajo
Scrumban con sprints semanales. Una rama por tarea (`feat/S4-03-embudo`), commits con Conventional
Commits, fusión a `main` con `--no-ff` y `Closes #N`, y un tag por sprint (`v0.N.0`).
