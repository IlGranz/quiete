Il campo di testo è quello dell'app Pasti e spesa: label sopra in `ink`, fondo `surface`, bordo morbido `line-field` da 1.5px, angoli `radius-md` (12px), alto 44px.

È l'unico elemento che non è "di plastilina": resta piatto e pulito, così si capisce subito dove si scrive.

**Struttura**: `q-field` (contenitore, meglio un `<label>`) con dentro:
- `q-field__label`: 14px, peso 500, `ink`, 4px sopra il campo;
- `q-field__input`: un `<input>` o una `<textarea>` (la textarea è alta almeno 140px e si allunga in verticale), padding 11px × 12px, testo `body`;
- `q-field__help`, opzionale: 13px in `ink-muted`, 6px sotto.

**Stati**
- Focus da tastiera: anello `focus` pieno di 3px, staccato di 2px.
- Errore: `is-error` sul contenitore. Il bordo diventa `danger` e il messaggio in `q-field__help` diventa `danger`.

**Cosa fornisci**: una label breve, un placeholder con un esempio ("Es. Pasta e ceci"), un testo di aiuto o di errore, l'`inputmode` giusto (`decimal` per i pesi, `numeric` per le ripetizioni).

**Fai**
- Scrivi messaggi d'errore che dicono come rimediare: "Inserisci un peso maggiore di zero".
- Per i numeri usa `q-num`, così le cifre restano allineate.

**Non fare**
- Non mettere la label dentro al campo al posto del placeholder: sparisce mentre scrivi.
- Non segnalare l'errore solo col colore: c'è sempre il testo.

**Accessibilità**: il bordo `line-field` è volutamente tenue (circa 1.4:1, come in Pasti e spesa), sotto il 3:1 consigliato per i bordi dei controlli. Il campo si riconosce comunque dalla label e dal fondo. Se un giorno serve più evidenza, basta usare `line-strong` come bordo.
