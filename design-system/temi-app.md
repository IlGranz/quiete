# Temi delle app

Ogni app ha **un solo tema, fisso**. I nomi dei token sono gli stessi in tutte le app: cambiano solo i valori. Così un componente scritto una volta funziona ovunque.

## I temi di oggi

| Tema | App | Carattere | Fondo | Accento |
| --- | --- | --- | --- | --- |
| `ricette` | Ricette, spesa | Naturale, chiaro, caldo: avena, salvia, terracotta | `#f5f1e8` | `#4f6b45` salvia |
| `palestra-giallo` | Palestra | Scuro e concentrato, energia gialla | `#0c0c0d` | `#f2cf3c` sole |
| `palestra-azzurro` | Palestra (variante) | Scuro e fresco, azzurro limpido | `#0a0c0e` | `#69c3ff` cielo |

## Creare il tema di una nuova app

1. **Scegli il fondo**: chiaro (avena, carta, pietra) o scuro (nero caldo o freddo). Un'app è o chiara o scura, non entrambe.
2. **Scegli un solo accento.** Un colore, quello che ricorderai dell'app. Nei temi chiari va scuro e un po' spento (come la salvia); nei temi scuri chiaro e luminoso (come il giallo e l'azzurro).
3. **Deriva le superfici dal fondo**, con piccoli salti di luminosità:
   - chiaro: `surface` un po' più chiaro di `bg`, `surface-raised` bianco, `surface-sunken` un po' più scuro di `bg`;
   - scuro: `surface` e `surface-raised` sempre più chiari di `bg`, `surface-sunken` appena più scuro.
4. **Tingi i neutri verso il fondo**: in un tema caldo grigi caldi, in un tema freddo grigi freddi (come `ink-muted` di `ricette` e di `palestra-azzurro`).
5. **Calcola `on-accent`**: se l'accento è chiaro, testo quasi nero; se è scuro, testo quasi bianco.
6. **Controlla i contrasti** (es. con webaim.org/resources/contrastchecker):
   - `ink`, `ink-muted`, `accent-ink`, `success`, `warning`, `danger` almeno **4.5:1** su `bg`, `surface`, `surface-raised`, `surface-sunken`;
   - `on-accent` su `accent` almeno 4.5:1;
   - `line-strong` e `focus` almeno **3:1** su tutte le superfici.
7. **Aggiungi il tema** a `tokens.json` (un'altra voce in `themes` e un valore per ogni token colore) e ai file in **Codice**.

## Cosa non cambia mai tra un'app e l'altra

Font, scala tipografica, spaziature, raggi, ombre, durate e curve. Se ti viene voglia di cambiare uno di questi per una sola app, è un segnale che va cambiato per tutte, o per nessuna.
