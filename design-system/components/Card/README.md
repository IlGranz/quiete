La card è un cuscinetto di plastilina: superficie `surface` (o una tinta pastello), raggio `radius-lg` (24px), ombra `shadow-clay`, padding `space-4` × `space-5`.

**Classi**
- `q-card`: la card in rilievo.
- Tinte pastello: `q-card--warm` (`tint-warm`), `q-card--cool` (`tint-cool`), `q-card--accent` (`accent-soft`). Alternale per distinguere tipi di contenuto, non per decorare.
- `q-card--tap`: la card si può toccare. Premuta si abbassa (scala 0.98) e l'ombra entra dentro (`shadow-clay-pressed`).
- Dentro: `q-card__title` (stile `headline`) e `q-card__meta` (stile `caption` in `ink-muted`). Per un numero protagonista usa `number-md` o `number-xl` con `q-num`.

**Cosa fornisci**: un titolo, una riga di metadati e, se serve, un numero o un'immagine (raggio `radius-md` dentro la card).

**Movimento**: in una lista le card entrano col Respiro in cascata (`q-respiro-lista` sul contenitore). Toccata, una card si apre nel dettaglio con l'**Espansione** (vedi Animazioni).

**Fai**
- Una card = una cosa (una ricetta, un esercizio, una lista).
- Tra una card e l'altra metti almeno `space-4`, altrimenti le ombre si toccano.
- Al massimo tre tinte diverse per schermata.

**Non fare**
- Card dentro card: il rilievo dentro il rilievo diventa confuso.
- Card piene di `accent`: l'accento pieno resta per l'azione principale.
- Più di tre righe di testo: il resto va nel dettaglio.
