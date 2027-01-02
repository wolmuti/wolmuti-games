# Classifica mondiale dei giochi Wolmuti: come collegarsi

Versione 1.0.0. Un solo servizio su wolmuti.com, una classifica separata per ogni gioco, lo stesso giocatore in tutti i giochi del sito. È un plugin WordPress («Wolmuti Classifica»); i giochi non devono installare nulla sul server.

## In breve

1. Copia `classifica.js` dentro la pagina del gioco, così com'è. Non ha dipendenze e va da Chrome 80 in su.
2. Nella Content-Security-Policy aggiungi `connect-src 'self'` per la pagina sul sito. Se la stessa regola vale anche nell'APK (`file://`), scrivi `connect-src https://wolmuti.com`, che va bene in entrambi.
3. Nell'APK aggiungi il permesso `android.permission.INTERNET`. L'origine `null` di `file://` è accettata; non si usano cookie.
4. A fine livello chiama `Classifica.send(GIOCO, punti, livelli)` e mostra la posizione.

Codici dei giochi: `rovescio`, `attack`, `labirinto`.

## Chi è il giocatore

Il servizio riconosce chi gioca da un codice casuale di 20 caratteri, non dal nome. Lo crea il server con `join` e lo dà una volta sola; la libreria lo conserva in `localStorage`, chiave `wolmuti-player`, come `{ code, nick }`. Serve per non creare doppioni, cambiare nome e cancellare i dati. I giochi non lo inventano, e anche il nome guest lo crea il server. Chi aveva già un nome nel gioco lo passa a `join`; se viene rifiutato, entra come guest.

## Uso dal gioco

```js
await Classifica.join('Nickname')   // entra con un nickname
await Classifica.join()             // entra come guest: nome unico, per esempio Guest-7K3Q9
Classifica.me                       // { code, nick } oppure null
await Classifica.send('attack', 12500, 7)
// { nick, score, rank, total, was, next: { nick, score } oppure null }
await Classifica.board('attack')    // { top: [{ rank, nick, score, me }], me }
await Classifica.rename('Altro')
await Classifica.leave()            // cancella subito nome e punti dal server, in tutti i giochi
Classifica.pass                     // codice giocatore, per un altro dispositivo
await Classifica.enter('XXXXX-…', 'attack') // stesso giocatore su un altro dispositivo
```

- `rank` è la posizione, `total` il numero di giocatori; a pari punti la posizione è la stessa.
- `was` è la posizione di prima (0 la prima volta): se è più alta di `rank`, chi gioca ha superato qualcuno.
- `next` è chi sta subito davanti, oppure `null` per chi è in testa.
- `board` funziona anche per chi non è entrato: in quel caso `me` è `null`.

Ogni chiamata può fallire con un errore che ha `.code`; il testo lo scrive il gioco nella sua lingua:

| code | significato |
|---|---|
| `offline` | rete o servizio assenti: i punti restano sul dispositivo |
| `who` | codice giocatore non valido o cancellato |
| `nick_len`, `nick_chars`, `nick_bad`, `nick_taken` | nickname corto o lungo, caratteri non ammessi, non permesso, già usato |
| `score` | punteggio non valido |
| `slow` | troppe richieste |
| `db` | errore del servizio |

## Senza libreria

`POST https://wolmuti.com/wp-json/wolmuti-classifica/v1/<azione>`, corpo `application/x-www-form-urlencoded`, risposta JSON. Solo POST, così il codice non finisce negli indirizzi.

| azione | campi |
|---|---|
| `join` | `nick` (facoltativo) |
| `score` | `code`, `game`, `score`, `level` |
| `board` | `game`, `code` (facoltativo) |
| `name` | `code`, `nick` |
| `leave` | `code` |

Un errore ha stato 4xx o 5xx e il campo `code` della tabella sopra.

## Regole

- **Punteggio:** numero intero, totale migliore di chi gioca, non la singola partita. Il servizio conserva il più alto: inviarlo due volte non crea doppioni. `level` è il numero di livelli completati o il più lontano raggiunto, da 1 a 99999.
- **Punti massimi per livello:** `rovescio` 200, `labirinto` 1.000, `attack` 200.000. Oltre si riceve `score`.
- **Senza rete:** non si tiene una coda. Si rimanda il totale al livello successivo o all'apertura del menu.
- **Con i trucchi attivi** non si invia.
- **Difficoltà:** la classifica è una sola per gioco. Se serve, pesate i punti per difficoltà prima di inviarli.
- **Limiti:** 3000 richieste e 200 nuovi giocatori all'ora per connessione.
- Un nome o un punteggio si toglie in Bacheca › Impostazioni › Classifica giochi.

## Nickname

Da 3 a 16 caratteri: lettere, numeri, spazi, trattini, almeno una lettera. Il server rifiuta email, indirizzi web, sei cifre di fila, parole offensive, nomi riservati e nomi già usati, anche scritti in modo diverso.

## Che cosa deve esserci nel gioco

- Menu «Score» con punti, posizione e primi dieci.
- Messaggio «Sei nella posizione X nel mondo», più gli altri messaggi: tutti attivi all'inizio, ognuno disattivabile dal menu Score.
- Nickname a scelta oppure guest unico.
- Incoraggiamenti discreti: una riga a fine livello, mai finestre che interrompono.

Come modello c'è `punteggio.js` di «Wolmuti e il mondo al rovescio»: contiene i testi in sei lingue, da riusare.

## Privacy

- Nome e punti si inviano solo dopo la scelta di chi gioca. Prima, aprire il menu legge soltanto la classifica.
- Il server conserva: nome, gioco, punteggio migliore e data, livelli, giorno dell'ultimo uso, impronta del codice. Niente email, età, posizione o identificativi del telefono.
- L'IP non si salva: una sua impronta conta le richieste per un'ora al massimo e si cancella entro il giorno dopo.
- I dati si cancellano dalla classifica con `leave` oppure dopo 24 mesi senza giocare. Nelle copie di sicurezza del sito possono restare finché le copie vengono sostituite: nei testi scrivete «dalla classifica», non «da ogni copia».
- Vicino alla scelta scrivete di non usare il nome vero e, sotto i 16 anni, di chiedere prima a un genitore. Il GDPR (articolo 8) lascia ai Paesi un'età fra 13 e 16 anni: 16 va bene per tutti.
- **Labirinto stregato, dai 7 anni:** non offrite un nickname libero. Meglio il guest o un nome composto da un elenco vostro, per esempio «Gatto blu 27», inviato con `join`.
- I testi dell'informativa in cinque lingue sono in `privacy-classifica.json`.
- L'informativa del sito ha un paragrafo «Classifica dei giochi» che vale per tutti. Ogni gioco corregge il proprio paragrafo e i testi che oggi dicono «non raccoglie dati» o «non usa internet», licenza compresa, e su Google Play la sezione «Sicurezza dei dati» prima di inviare una versione con la classifica.
