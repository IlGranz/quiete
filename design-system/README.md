Quiete è la base comune di tutte le mie app: stessa forma, stesso ritmo, stesse animazioni. **Il colore invece cambia da app ad app**: ogni app sceglie un tema (Ricette, Palestra · Giallo, Palestra · Azzurro, o uno nuovo) e lo tiene fisso, senza modalità chiaro/scuro.

Così due app diverse si riconoscono come sorelle anche se una è color avena e salvia e l'altra è nera e gialla: le riconosci da come respirano, non dal colore.

## Principi

1. **Calma prima di tutto.** Tanto spazio, pochi elementi per schermata, un solo colore forte. Se una schermata sembra piena, togli qualcosa.
2. **Tutto è di plastilina.** Bottoni, card, chip e barre sono morbidi e gonfi (claymorphism): un'ombra esterna, una luce interna in alto, un'ombra interna in basso. Quando li tocchi si schiacciano. Fanno eccezione i campi di testo, che restano piatti e puliti.
3. **Il colore è dell'app, la forma è del brand.** Font, raggi, spaziature, ombre e animazioni sono identici ovunque. Cambiano solo i valori dei token colore.
4. **Movimento morbido ma con carattere.** Ogni animazione si posa piano (`ease-soft`) e nasce dal gesto dell'utente: dal dito, dal bottone, dalla card toccata. Mai movimento decorativo che gira da solo.
5. **I numeri sono protagonisti.** Peso, minuti, porzioni: grandi, in `number-xl`, con cifre tabellari.

## Il tono delle parole

- Scrivi in italiano, dando del **tu**, frasi brevi. "Salva la ricetta", non "Clicca qui per salvare la ricetta".
- Bottoni con un **verbo**: "Aggiungi alla spesa", "Inizia l'allenamento", "Annulla".
- Maiuscola solo a inizio frase, anche nei titoli ("Lista della spesa", non "Lista Della Spesa"). Il maiuscolo tutto è solo per lo stile `label`.
- Niente emoji nell'interfaccia. Le celebrazioni le fa l'animazione, non le faccine.
- Errori umani e utili: "Non riesco a salvare: controlla la connessione e riprova", non "Errore 500".
- Stati vuoti gentili, con un'azione: "Nessuna ricetta ancora. Aggiungi la prima".

## Colore

Ogni app usa **gli stessi nomi di token**, con i valori del suo tema. Nel codice imposti il tema una volta sola (`data-theme="ricette"` sul tag `<html>`, o il tema corrispondente in Flutter) e non lo cambi più.

- Sfondo schermata `bg`; card e liste su `surface`; sheet, modali e toast su `surface-raised`; campi e pozzetti su `surface-sunken`.
- Testo in `ink`; testo secondario in `ink-muted`. `ink-faint` solo per il disabilitato.
- `accent` è il colore dell'app: **al massimo un elemento pieno per schermata** (il bottone principale o lo switch acceso). Testo sopra l'accento sempre in `on-accent`, mai bianco fisso: nei temi scuri l'accento è chiaro e il testo sopra è scuro.
- Per testo e icone nel colore dell'app usa `accent-ink`; per un fondo tenuto (chip selezionata, riga attiva) usa `accent-soft`.
- `success`, `warning`, `danger` solo per stati, sempre con un'icona o una parola: il colore da solo non basta.
- Divisori in `line`. Campi di testo con bordo `line-field` da 1.5px, come nell'app Pasti e spesa. Altri controlli che hanno un bordo (switch spento) usano `line-strong`.
- Card in tinte pastello: `tint-warm`, `tint-cool` e `accent-soft`, al massimo tre per schermata. Sopra ci vanno `ink`, `ink-muted` o `accent-ink`.
- I token `palette-*` sono per grafiche, icone delle app e materiale del brand. Nelle schermate usa sempre i token semantici.
- Ogni coppia testo/sfondo indicata nelle note dei token rispetta almeno 4.5:1 in tutti e tre i temi; bordi dei controlli e anello di focus almeno 3:1.

Per creare il tema di una nuova app segui la sezione **Temi delle app**.

## Tipografia

Un solo font per tutto: **Manrope** (Google Fonts), dal 400 all'800. È morbido e tondo ma resta preciso, e le sue cifre sono belle grandi.

- Un `display` al massimo per schermata. Titolo di pagina in `title-1`, sezioni in `title-2`, card e righe in `headline`.
- Testo corrente in `body` (16px, mai meno su mobile); bottoni e campi in `callout`; metadati in `caption`.
- `label` (maiuscolo, spaziato) solo per etichettare gruppi ("OGGI", "COLAZIONE").
- Numeri importanti in `number-xl` o `number-md` con `font-variant-numeric: tabular-nums`, così non ballano quando cambiano.
- Titoli in `ink`; mai titoli nel colore d'accento.

## Spazio e forme

- Griglia da 4px. Margine laterale dello schermo `space-4`; padding delle card `space-4`; tra righe `space-3`; tra blocchi `space-5`; tra sezioni `space-6`.
- Raggi generosi: card `radius-lg`, campi `radius-md`, sheet e modali `radius-xl`, bottoni principali e chip `radius-full`.
- Separa le cose con lo spazio prima che con le linee. Se serve una linea, `line` da 1px.
- Il rilievo si fa solo con le ombre clay:
  - `shadow-clay` per gli oggetti in rilievo (card, bottone morbido, barra di navigazione, toast);
  - `shadow-clay-sm` per quelli piccoli (chip, pallino dello switch, bottoni piccoli);
  - `shadow-clay-accent` solo sugli oggetti pieni di `accent`;
  - `shadow-clay-pressed` per ciò che è premuto o incavato (chip accesa, track dello switch, tab attiva);
  - `shadow-float` per i bottom sheet.
- Lascia almeno `space-4` tra due oggetti in rilievo, così le ombre non si toccano.
- Nei temi scuri la plastilina c'è lo stesso: luce interna appena accennata e ombre più profonde.
- Area toccabile minima 44×44px, anche quando l'elemento disegnato è più piccolo.

## Movimento

Le animazioni sono la firma più forte di Quiete: c'è una sezione intera, **Animazioni**, con le sei mosse del brand e i valori esatti. In breve:

- Durate `dur-instant` → `dur-gentle`, curve `ease-soft` (default), `ease-glide`, `ease-settle`, `ease-exit`.
- Gli elementi entrano con il **Respiro** (salgono di 12px, si mettono a fuoco e compaiono), in cascata di `stagger`.
- Tutto ciò che si tocca reagisce con la **Pressione**: si schiaccia come plastilina e si rigonfia con `ease-settle`.
- Con "riduci movimento" attivo restano solo le dissolvenze.

## Stati e focus

- Premuto: schiacciato (scala 1.02 × 0.94) con `shadow-clay-pressed`, in `dur-instant`. Disabilitato: opacità 0.4, senza ombra e senza animazione.
- Focus da tastiera: anello `focus` pieno di 3px, staccato di 2px dall'elemento, con l'angolo che segue il raggio dell'elemento.
- Caricamento: skeleton su `surface-sunken` con un'onda lenta, non spinner, quando si conosce già la forma del contenuto.

## Iconografia

- Usa **Lucide** (lucide.dev, anche `lucide_icons` per Flutter e `lucide-react-native`): tratto 1.75px, angoli arrotondati, 24px (20px dentro i bottoni e le chip).
- Le icone prendono il colore del testo vicino (`ink`, `ink-muted`, `on-accent`, `accent-ink`).
- Niente emoji come icone, niente icone piene mischiate a icone a tratto.
- Il brand non ha ancora un logo: il nome di ogni app si scrive in Manrope 800 in `ink`.

## Componenti

I componenti di base (Bottone, Card, Campo, Chip, Switch, Barra di navigazione, Toast) hanno ognuno un'anteprima dal vivo e le regole d'uso. Le classi CSS stanno in `project/components/bundle.css` e sono pronte da copiare; le stesse regole valgono per i widget Flutter, vedi **Codice**.
