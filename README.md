# La Mosca

**Le di B/. 20 a un cerebro de mosca para que apueste en el fútbol panameño.**

![La mosca en su cuarto, frente a la tele que transmite la final de la LPF, con su apuesta por Árabe Unido @8.02](docs/img/cuarto.webp)

La Mosca es una simulación pública y autónoma: un cerebro construido a partir de neuronas reales de *Drosophila melanogaster* decide, cada mañana, cómo apostar en partidos reales de la Liga Panameña de Fútbol (LPF) y de la Selección de Panamá. Gana, pierde y aprende como aprende una mosca. El dinero es ficticio; todo lo demás se puede verificar.

**Sitio:** https://la-mosca.pages.dev

## En resumen

| | |
| --- | --- |
| **Cerebro** | 296 neuronas reales del cuerpo pedunculado (el centro de aprendizaje de la mosca) y sus 4.181 conexiones, tomadas del conectoma **MaleCNS v1.0** de HHMI Janelia |
| **Aprendizaje** | La dopamina modifica las sinapsis según cuánto lo sorprendió el resultado, siguiendo el mecanismo descrito en la literatura del cuerpo pedunculado |
| **Cuotas** | Dos modelos probabilísticos (Elo + Poisson Dixon-Coles): uno entrenado con 973 partidos de la LPF y otro con 301 partidos de Panamá |
| **Autonomía** | GitHub Actions corre todo cada mañana de Panamá, sin intervención humana, y publica un resumen cada semana |
| **Transparencia** | Cada apuesta queda en el historial público de git **antes** del partido; cada decisión es reproducible |

## Cómo funciona

1. **El precio.** Un modelo Elo + Dixon-Coles cotiza cada partido con el margen de una casa de apuestas real.
2. **El olor.** Cada opción (local, empate, visitante) le llega a la mosca como un olor.
3. **El cerebro.** Ese olor recorre las conexiones reales del cuerpo pedunculado.
4. **La decisión.** Apuesta por lo que más le atrae, o pasa si nada le huele bien.
5. **El aprendizaje.** Con el resultado, la dopamina de premio o de castigo cambia sus sinapsis.

![El panel del cerebro: las 296 neuronas con sus ramas reales y las que se encendieron ante la apuesta por Árabe Unido](docs/img/cerebro.webp)

*Las 296 neuronas con su forma real. Se encienden las que respondieron a la jugada.*

![La libreta abierta en la final: el boleto pegado, el sello "En juego" y las notas de la mosca](docs/img/libreta.webp)

*La libreta: cada partido es una página con el boleto, el sello y lo que pensó la mosca.*

![El cuarto en rojo, con la bandera de Panamá, el día antes de Perú vs Panamá](docs/img/marea-roja.webp)

*Marea Roja: cuando juega la Sele, el cuarto se pone rojo.*

## Resultados

- **Modelos de cuotas**, evaluados en orden cronológico: log loss 1X2 de 1.059 en la LPF (frente a 1.093 de las frecuencias históricas) y 0.910 con la Selección (frente a 0.939 del Elo puro).
- **Infancia:** antes de debutar vivió 973 partidos reales de la LPF. Apostó en 832, acertó el 36.2 % y perdió 6.1 %, justo lo que cobra la casa: se comporta como un apostador, no como un oráculo.

## Documentación

- [Cómo funciona](docs/como-funciona.md): metodología completa, validación, reglas de la casa y limitaciones.
- [MaleCNS](docs/malecns.md): cómo se extrajo el cerebro del conectoma.
- [Desarrollo](docs/desarrollo.md): correrlo localmente, arquitectura, automatización y datos.
- Ficha técnica en PDF (3 páginas): [español](docs/ficha/La_Mosca_ficha_es.pdf) · [English](docs/ficha/La_Mosca_ficha_en.pdf).

## Aviso y créditos

Dinero ficticio. Esto no es una casa de apuestas, y no apuestes lo que diga una mosca.

- Datos neuronales: MaleCNS v1.0, HHMI Janelia FlyEM Project, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Partidos: [TheSportsDB](https://www.thesportsdb.com/) y [API-Football](https://www.api-football.com/).
- Selecciones: [World Football Elo Ratings](https://www.eloratings.net/).
- Tipografías: Big Shoulders Display, Atkinson Hyperlegible, Kaushan Script, Caveat y Courier Prime (SIL Open Font License).

El proyecto selecciona y transforma estos datos; no implica respaldo de sus autores.

## Licencia

- **Código:** [MIT](LICENSE).
- **Conectoma MaleCNS:** CC BY 4.0; la atribución y el detalle de lo que se usa están en [`docs/malecns.md`](docs/malecns.md).
- **Datos de partidos:** el repo guarda datos obtenidos de API-Football (partidos de la LPF y de la Selección de 2022 a 2024, en `data/history/`) y de TheSportsDB (partidos normalizados en `data/matches.json`, con enlaces a sus escudos), además de los ratings de World Football Elo Ratings en `data/international/`. Esos datos siguen sujetos a los términos de cada servicio y no quedan cubiertos por la licencia MIT.
