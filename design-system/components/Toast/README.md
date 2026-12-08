Il toast conferma un'azione appena fatta, con una possibilità di annullarla, e sparisce da solo.

**Struttura**: `q-toast` (`role="status"`) con `q-toast__icon` (Lucide 22px, di solito `circle-check` in `success`), `q-toast__text` e un bottone `q-btn--ghost q-btn--sm` opzionale ("Annulla"). Fondo `surface-raised`, ombre `shadow-clay` e `shadow-float`, raggio `radius-lg`.

**Movimento**: entra salendo di 24px, da sfocato a nitido, in `dur-slow` · `ease-settle` (si gonfia un attimo prima di posarsi); dopo circa 2,5 secondi esce con `q-esci` (`dur-base` · `ease-exit`).

**Cosa fornisci**: una frase al passato, corta ("Ricetta aggiunta alla spesa"), l'azione di annullamento se esiste.

**Fai**
- Posizionalo in basso, sopra la barra di navigazione, con margine `space-4`.
- Uno alla volta: il nuovo sostituisce il vecchio.

**Non fare**
- Errori importanti in un toast che sparisce: quelli restano sulla schermata finché non si risolvono.
- Più di una riga di testo.
