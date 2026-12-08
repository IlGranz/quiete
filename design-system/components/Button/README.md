Il bottone di Quiete è una pillola di plastilina alta 52px: gonfia a riposo, quando la premi si schiaccia e l'ombra entra dentro.

**Varianti** (classe `q-btn` più una di queste):

- `q-btn--primary`: riempito di `accent`, testo `on-accent`, ombra colorata `shadow-clay-accent`. **Uno per schermata**, per l'azione principale.
- `q-btn--soft`: fondo `surface` con `shadow-clay`, testo `ink`. Per le azioni secondarie importanti.
- `q-btn--ghost`: solo testo `accent-ink`, senza rilievo. Per Annulla, Indietro e le azioni minori.
- `q-btn--danger`: fondo `surface` in rilievo, testo `danger`. Solo per azioni distruttive, sempre con una conferma.
- Modificatori: `q-btn--sm` (40px, dentro card e liste, con `shadow-clay-sm`) e `q-btn--block` (tutta la larghezza, in fondo ai form).

**Pressione**: mentre il dito preme, il bottone si schiaccia (scala 1.02 × 0.94) e prende `shadow-clay-pressed` in `dur-instant`. Al rilascio torna gonfio con `ease-settle`.

**Cosa fornisci**: il testo, cioè un verbo ("Salva", "Inizia allenamento"); un'icona Lucide da 20px prima del testo, se serve; `disabled` quando il bottone non è disponibile.

**Fai**
- Metti il primario in basso, dove arriva il pollice, spesso con `q-btn--block`.
- Lascia almeno `space-4` intorno ai bottoni in rilievo, così l'ombra respira.
- Tieni il testo su una riga.

**Non fare**
- Due primari vicini: il secondo diventa `soft` o `ghost`.
- Bottoni solo icona senza `aria-label`.
- Testo bianco fisso sopra l'accento: usa sempre `on-accent`.

In Flutter: `FilledButton` con `QTheme` applicato ha già forma, altezza e colori. Avvolgilo in `QPressable` per la Pressione e in `QClay` per l'ombra.
