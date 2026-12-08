Lo switch accende e spegne un'impostazione subito, senza bottone Salva.

**Struttura**: `<button class="q-switch" role="switch" aria-checked="true|false" aria-label="…">`. Il track è incavato (`shadow-clay-pressed`): spento è `surface-sunken` con un filo `line-strong`, acceso è `accent`. Il pallino è un bottoncino di plastilina `surface-raised` con `shadow-clay-sm`.

**Movimento**: mentre il dito preme, il pallino si allunga (da 26 a 32px) come se venisse tirato; al rilascio scivola e si posa con `ease-settle` in `dur-base`.

**Cosa fornisci**: l'etichetta (nella riga, a sinistra) e la stessa come `aria-label`, lo stato, l'effetto immediato.

**Fai**
- Mettilo a destra in una riga di lista alta almeno 56px; tutta la riga può essere toccabile.

**Non fare**
- Usarlo per scelte che richiedono conferma: lì serve un bottone.
