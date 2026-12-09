# Cómo funciona

La metodología completa de La Mosca: cómo se cotiza cada partido, cómo decide el cerebro, cómo aprende, qué tan buenos son los modelos y qué es real y qué es una decisión del proyecto. La extracción del cerebro desde el conectoma está en [`malecns.md`](./malecns.md).

## De un partido a una apuesta

```mermaid
flowchart LR
  A[TheSportsDB<br/>partidos LPF] --> D[(data/matches.json)]
  B[eloratings.net<br/>partidos y ratings<br/>de la Sele] --> D
  D --> E[Modelos de cuotas<br/>Elo + Dixon-Coles]
  E --> F[Cada opción<br/>se vuelve un olor]
  F --> G[Cerebro MaleCNS<br/>PN → KC → MBON]
  G --> H{Apostar o pasar}
  H --> I[(data/fly/bets.json<br/>commit público)]
  I -->|resultado real| J[Dopamina:<br/>premio o castigo]
  J --> G
  I --> K[Sitio en<br/>Cloudflare Pages]
```

1. **El precio.** Un modelo Elo convierte la fuerza de cada equipo en goles esperados, y una distribución Poisson con corrección Dixon-Coles produce la probabilidad de cada marcador. De ahí salen todos los mercados (1X2, más/menos de 2.5, ambos anotan, marcador exacto), cotizados con el 6 % de margen de una casa de apuestas real. Para la Sele, el rating de World Football Elo, con +100 de localía según el país donde se juega, alimenta el mismo modelo de goles, calibrado con la historia de Panamá.
2. **El olor.** La mosca no lee números: cada opción (local, empate, visitante) le llega como un olor, un patrón fijo sobre 48 glomérulos de entrada.
3. **El cerebro.** Ese patrón recorre las conexiones reales: neuronas de proyección (PN), células de Kenyon (KC), de las cuales solo queda activo ~10 %, y neuronas de salida (MBON) que empujan a acercarse o a evitar. La dirección de cada neurona de salida se deriva del propio conectoma.
4. **La decisión.** Elige con algo de azar, más cuanto más audaz está; a veces "se atreve" con la cuota más alta. Si ninguna opción le atrae, no apuesta, y eso también queda registrado.
5. **El aprendizaje.** Al conocer el resultado, la dopamina de premio (neuronas PAM) o de castigo (PPL1) debilita las sinapsis que estaban activas, en proporción a la sorpresa: ganar con un batacazo enseña mucho; ganar con el favorito, poco.

Antes de debutar, la mosca "vivió" en orden cronológico 973 partidos reales de la LPF (2022 a 2026), sin conocer los resultados de antemano, y llega a su debut con preferencias formadas por su propia historia.

## Resultados y validación

Los modelos se evalúan en orden cronológico: cada predicción solo usa partidos anteriores.

| Modelo | Partidos | Log loss 1X2 (menor es mejor) | Referencia |
| --- | --- | --- | --- |
| Cuotas LPF | 973 | **1.059** | 1.093 (frecuencias históricas) |
| Cuotas Selección | 301 | **0.910** | 0.939 (Elo puro) |

| Infancia de la mosca | |
| --- | --- |
| Apuestas | 832 (y 141 partidos que decidió no apostar) |
| Acierto | 36.2 % |
| Retorno | −6.1 % (la casa cobra 6 % de margen: se comporta como un apostador real, no como un oráculo) |
| Quiebras | 3 |

## Real frente a modelado

| Viene de los datos | Decisión del proyecto |
| --- | --- |
| Identidad, tipo y neurotransmisor de cada neurona | Actividad neuronal y su dinámica |
| Conexiones y número de sinapsis | Codificación de cada opción como olor |
| Morfología 3D de cada neurona | Regla de aprendizaje y "audacia" |
| Partidos, fechas, sedes y resultados | Cuotas, saldo y apuestas |

## Reglas de la casa

- **Saldo.** El saldo es el efectivo en mano; lo apostado queda "en juego" hasta que se liquida.
- **Quiebra.** Solo quiebra si no le alcanza para la apuesta mínima (B/. 1) y no le queda nada en juego. Vuelve a empezar con B/. 20 y la quiebra queda anotada.
- **Partidos aplazados.** La apuesta espera 72 horas. Si el partido se juega o recibe fecha nueva, sigue viva; si no, se anula y se devuelve lo apostado. Si después el partido recibe fecha nueva, la mosca lo vuelve a decidir con las cuotas de ese momento.
- **Selección reprogramada.** Si la fuente cambia la fecha de un partido de Panamá, la fecha vieja se anula (con devolución) y la nueva se trata como un partido distinto.
- **Decisiones definitivas.** Cada partido se decide una sola vez, incluida la decisión de no apostar. La única excepción es una apuesta anulada porque el partido no se jugó en su fecha.

## Limitaciones

- La actividad neuronal es un modelo simplificado (sin potenciales, tiempos biológicos ni inhibición explícita). El proyecto usa conectividad real, pero no afirma reproducir la electrofisiología de la mosca.
- La división entre dopamina de premio y de castigo, y la codificación de los olores, son decisiones de modelado basadas en literatura, documentadas como tales.
- Los partidos de la Selección solo publican fecha (no hora), así que la mosca decide el día anterior.
- Las métricas de los modelos se calcularon con los mismos partidos usados para ajustar sus pocos parámetros (3 a 7), por lo que la mejora real puede ser algo menor.

## La experiencia

- **Escena 3D** (three.js, sin modelos externos): la mosca en su cuarto, frente a una tele que transmite el próximo partido, con Ciudad de Panamá por la ventana. El cielo sigue la hora de quien visita.
- **Su día:** de 00:00 a 05:00 duerme boca arriba en su cama, como Gregorio Samsa; el día de un partido oficial de Panamá está nerviosa; celebra cuando Panamá gana. Cuando juega la Sele, el cuarto se pone rojo.
- **Panel del cerebro:** las 296 neuronas dibujadas con sus ramas reales (los esqueletos oficiales de MaleCNS), reproduciendo la decisión del día, y al lado un cuadro por neurona que muestra cuáles se encendieron.
- **La libreta:** un cuaderno de bocetos que se abre y se hojea; cada partido es una página doble con el boleto pegado, un sello de goma (en juego, pegó, perdí) y las notas a mano de la mosca.
- Español e inglés, diseño responsive y soporte para movimiento reducido.

Vistas previas: `?hora=1` (dormida), `?animo=nervous`, `?animo=celebrating`, `?marea=1` (Marea Roja), `?ahora=2026-11-12T20:00:00Z` (el sitio en otro momento).
