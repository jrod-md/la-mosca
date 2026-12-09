# Desarrollo

Cómo correr La Mosca localmente, cómo está organizado el código y qué hace cada automatización.

## Ejecutarlo localmente

Requiere Node.js 22.12 o superior.

```bash
npm ci
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run sync:matches` | Sincroniza partidos y ratings (`-- --from AAAA-MM-DD --to AAAA-MM-DD` para reconstruir un rango) |
| `npm run fly:daily` | El día de la mosca: liquidar, aprender, apostar |
| `npm run fly:upcoming` | Recotiza los próximos partidos sin apostar |
| `npm run calibrate:odds` | Reentrena el modelo de la LPF |
| `npm run calibrate:international` | Reentrena el modelo de la Selección |
| `npm run fly:raise` | Vuelve a criar la mosca desde cero (se niega si ya tiene apuestas en vivo) |

Validación completa:

```bash
npm run typecheck
npm test
python -m unittest discover -s scripts -p "test_*.py"
npm run build
```

El sitio no necesita variables de entorno. `NEUPRINT_TOKEN` y `API_FOOTBALL_KEY` solo se usan localmente para regenerar datos científicos e históricos, y nunca forman parte del build. [`.env.example`](../.env.example) lista sus nombres, sin valores.

## Arquitectura

| Capa | Herramientas |
| --- | --- |
| Frontend | React, TypeScript, Vite, three.js |
| Modelos y cerebro | TypeScript puro, sin dependencias de ML |
| Extracción científica | Python, `neuprint-python` (conectoma MaleCNS) |
| Automatización | GitHub Actions (diario, semanal y mensual) |
| Hosting | Cloudflare Pages (sitio estático, sin servidor) |

```text
src/brain/      el cerebro: circuito, olores, decisión, aprendizaje
src/odds/       modelos de cuotas: Elo, Dixon-Coles, Selección
src/football/   fuentes de partidos, bitácora de corridas y diario semanal
src/scene/      escena 3D y panel del cerebro
src/site/       páginas y textos (ES/EN)
scripts/        jobs diarios, calibración, extracción científica, tarjeta para compartir
data/           todo lo que la mosca vive, versionado en git
tests/          pruebas de modelos, cerebro, datos y estados de ánimo
docs/           metodología, extracción científica, diseño e imágenes
```

**Pruebas:** 44 automatizadas en TypeScript y 9 en Python (extractores científicos, modelos, cerebro, integridad de datos), ejecutadas en cada push. El job diario vuelve a correrlas con los datos nuevos y no publica nada que rompa el sitio.

## Automatización

| Workflow | Cuándo | Qué hace |
| --- | --- | --- |
| `daily.yml` | Todos los días, en la mañana de Panamá | Sincroniza partidos, liquida, aprende, apuesta, verifica y publica |
| `weekly.yml` | Cada lunes | Publica el resumen de la semana como comentario en el issue "Diario de la mosca" (las semanas sin apuestas no publican nada) |
| `monthly.yml` | Día 1 de cada mes | Reentrena ambos modelos de cuotas |
| `ci.yml` | Cada push | Tipos, pruebas, build y revisión de credenciales |

GitHub suele arrancar las corridas programadas con horas de atraso, así que `daily.yml` tiene seis horarios desde la madrugada. El primero que arranca hace el trabajo; los demás terminan sin hacer nada, salvo que todavía falte el resultado de un partido ya jugado.

Si eloratings.net entrega su tabla de ratings incompleta (pasa mientras reescribe sus archivos), la sincronización reintenta y, si sigue mal, usa los ratings del día anterior y lo anota como aviso.

Los commits automáticos los firma **`mosca-bot`**, la identidad de GitHub Actions de estos jobs. Si una corrida falla, el error queda registrado en `data/runs.json`.

## Datos

| Archivo | Contenido |
| --- | --- |
| `data/matches.json` | Base de partidos normalizada; solo crece |
| `data/runs.json` | Bitácora de cada corrida, incluidas las fallidas y sus avisos |
| `data/fly/state.json` | El cerebro: pesos sinápticos, saldo, audacia, rachas |
| `data/fly/bets.json` | Apuestas en vivo y partidos que decidió no apostar |
| `data/fly/upcoming.json` | Próximos partidos ya cotizados |
| `data/fly/tastes.json` | Sus gustos por equipo, con una foto por día |
| `data/fly/infancy.json` y `infancy-bets.json` | Su "infancia": 973 partidos y 832 apuestas |
| `data/model/` | Parámetros y métricas de ambos modelos de cuotas |
| `data/international/ratings.json` | Rating Elo de cada selección, actualizado a diario |
| `data/history/` | Temporadas 2022 a 2024 de la LPF (API-Football) |

## Diseño

[`PRODUCT.md`](./PRODUCT.md) es la ficha de diseño del sitio: público, tono, referencias a evitar y principios visuales.
