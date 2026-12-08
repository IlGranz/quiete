La chip è una pillola di plastilina per filtri e scelte multiple: spenta sta in rilievo (`shadow-clay-sm`), accesa si incava; quando si accende il colore `accent-soft` si allarga come una goccia dal punto toccato.

**Struttura**: `<button class="q-chip" aria-pressed="false">` con dentro `q-chip__check` (icona spunta Lucide 16px) e il testo. Accesa: classe `is-on` e `aria-pressed="true"`.

**La Goccia**: al `pointerdown` imposta `--x` e `--y` sulla chip con la posizione del dito rispetto alla chip; il `::before` si apre da lì in `dur-slow` · `ease-soft`. Senza coordinate parte dal centro.

**Cosa fornisci**: testo breve (1–3 parole), lo stato acceso/spento, la gestione del click.

**Fai**
- Usale in fila orizzontale scorrevole, `space-2` tra l'una e l'altra.
- Accesa = incavata (`shadow-clay-pressed`) + fondo `accent-soft` + testo `accent-ink` + spunta: più segnali, non solo il colore.

**Non fare**
- Chip come bottoni d'azione: per agire usa `Button`.
- Più di una riga di chip senza scorrimento.
