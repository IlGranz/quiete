La barra di navigazione in basso è una pillola di plastilina su `surface` (`shadow-clay`), con un incavo `accent-soft` (`shadow-clay-pressed`) che scivola da una voce all'altra.

**Struttura**: `<nav class="q-tabbar" role="tablist">` con dentro un `q-tabbar__pill` (decorativo) e 3–5 `q-tabbar__tab` (`role="tab"`, `aria-selected`), ciascuno con un'icona Lucide 22px e un'etichetta di una parola.

**Lo Scivolo**: cambiando voce, la pillola si allunga verso la nuova posizione e poi si stringe sulla voce scelta (`ease-glide`, un po' più di `dur-base`). La voce attiva diventa `accent-ink` e l'icona si solleva di un pixel.

**Cosa fornisci**: le voci (icona + etichetta), la voce attiva, la navigazione.

**Fai**
- Staccala dal bordo: margine `space-4` ai lati e sopra la safe area in basso.
- Etichette di una parola: "Oggi", "Spesa", "Storico".

**Non fare**
- Più di 5 voci, o voci senza etichetta.
- Pillola piena di `accent`: resta `accent-soft`, l'accento pieno è per l'azione principale.

In Flutter: un `Stack` con `AnimatedPositioned` (o `AnimatedAlign`) per la pillola, curva `QCurves.glide`.
