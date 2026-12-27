# Chi la sa?

Quiz a due con pedine e percorso, ognuno dal suo telefono.

## In breve
- L'app è la cartella `docs`. Nessun account, nessuna installazione, nessun costo.
- Chi crea la partita tiene le regole sul suo telefono; l'altro riceve una copia. I messaggi passano, cifrati con il codice della partita, da due servizi pubblici gratuiti (HiveMQ ed EMQX). Se uno cade resta l'altro.
- Serve internet. Se un telefono si spegne la partita si ferma e poi riprende.

## Cambiare i contenuti
- Domande: `strumenti/domande.txt` (domanda, giusta, tre sbagliate, nota). Canzoni: `strumenti/canzoni.txt`. Foto: `strumenti/immagini.txt`. Loghi: `strumenti/loghi.txt`. Film, frasi e rebus: `docs/js/film.js`; disegni dei film: `docs/js/scene.js`.
- Dopo una modifica: `node strumenti/scarica-canzoni.mjs` o `node strumenti/scarica-immagini.mjs` se servono, poi `node strumenti/crea-banca.mjs`.
- Penitenze e domande "Voi due": `docs/js/testi.js`.

## Prove
- `npm test`: regole, equilibrio, domande, collegamento.
- `npm run giro`: due telefoni finti giocano una partita per ogni modo.
- `node strumenti/prova-guai.mjs`: rete che cade, terzo giocatore, codice sbagliato, musica.
- `npm run avvia`: apre il gioco su http://localhost:5188

## Limiti
- I due servizi di messaggi e le anteprime di iTunes sono di altri e gratuiti: senza garanzia. Per farne un gioco pubblico servono un server proprio e i diritti sulla musica.
