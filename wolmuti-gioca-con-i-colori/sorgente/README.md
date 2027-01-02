# Wolmuti gioca con i colori (0.1.7)
Libro da colorare per bambini dai 3 anni, con le storie di Wolmuti. Un file HTML più le storie registrate in `voci/`, senza librerie esterne.
- `python3 build.py` controlla le cinque lingue e crea `out/index.html`, `out/voci/` e `out/SHA256.txt`. Si ferma se a una storia manca la voce.
- `node test.js` prova il gioco in un browser (serve Playwright); `node test.js tel` prova solo il telefono; `node voce.js` prova le voci; `node tap.js` il doppio tocco.
- `src/art.js` disegni e temi; `src/lang/` testi e storie; `src/game.js` strumenti, musica, voce; `src/legal/` licenze.
- Il disegno di Wolmuti è quello di «Wolmuti e il mondo al rovescio».
- Voci: italiano «Luna» di ElevenLabs (Eleven v4, piano a pagamento), altre lingue Supertonic 3 voce 1. Un mp3 per storia, sostituibile; `voci/tempi.json` ha inizio e durata di ogni frase. Se cambia il testo di una storia va rifatta la sua voce: `voci-strumenti/altre.py LINGUA` e `voci-strumenti/monta.py`. Se un file non si carica si usa la voce del dispositivo, poi il solo testo.
Limiti noti: portoghese con accento probabilmente brasiliano; non ancora provato su iPhone e Android veri.
App Android: `python3 app/apk.py STRUMENTI CHIAVE.p12 PASSWORD.txt USCITA.apk` rifà l'app da `out/index.html` (prima `build.py`; `app/icone.js` solo se cambia l'icona). Nel gioco, `window.WolmutiApp` fa da ponte per voce, salvataggio e tasto Indietro; nel browser non esiste. L'app non ha il permesso di usare internet: voci e file devono stare dentro l'app o nel telefono.
Firma: la chiave resta sul PC di Alex. `apk.py STRUMENTI app/certificato.cer - USCITA.apk` stampa l'impronta da firmare là; `app/Firma.java` mette poi la firma nell'app. Il certificato è pubblico.
«Torna al sito» (policy 40): elementi `.toSite`, solo nel browser; `game.js` salva il disegno e poi apre la home page nella lingua del gioco. In `plugin.py` `V` è la versione di gioco e pagina, `A` quella dell'app Android.
Doppio tocco (policy 39): in `game.js` ogni tocco fermo è tolto al browser su `touchend` (pulsanti compresi) e il clic lo crea il gioco; `touch-action` da solo non basta su iPad veri. `node tap.js [indirizzo]` lo controlla in ogni schermata.
