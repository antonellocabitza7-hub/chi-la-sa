# Chi la sa?

Quiz da due a quattro giocatori (o da soli) con pedine e percorso, ognuno dal suo telefono.

## In breve
- L'app è la cartella `docs`. Nessun account, nessuna installazione, nessun costo.
- Chi crea la partita tiene le regole sul suo telefono; gli altri ricevono una copia. I messaggi passano, cifrati con il codice della partita, da due servizi pubblici gratuiti (HiveMQ ed EMQX). Se uno cade resta l'altro.
- Serve internet. Se un telefono si spegne la partita si ferma e poi riprende.

## Cambiare i contenuti
- Domande: `strumenti/domande.txt` e tutti i file in `strumenti/nuove` (domanda, giusta, tre sbagliate, nota). Canzoni: `strumenti/canzoni.txt`. Foto: `strumenti/immagini.txt`. Loghi: `strumenti/loghi.txt`. Film, frasi e rebus: `docs/js/film.js`; disegni dei film: `docs/js/scene.js`.
- Dopo una modifica: `node strumenti/scarica-canzoni.mjs` o `node strumenti/scarica-immagini.mjs` se servono, poi `node strumenti/crea-banca.mjs`.
- Penitenze e domande "Voi due": `docs/js/testi.js`.
- Mini giochi: testi (bluff, "chi di noi", cose da ordinare, "solo tu") in `docs/js/giochi-testi.js`, regole e punti in `docs/js/giochi.js`, schermate in `docs/js/schermo-giochi.js`.
- Parole da disegnare: `docs/js/parole.js`. Categorie e gruppi: `docs/js/mazzo.js`.

## Prove
- `npm test`: regole, equilibrio, domande, collegamento.
- `npm run giro`: due telefoni finti giocano una partita per ogni modo (con `N=4` sono quattro).
- `node strumenti/prova-guai.mjs`: rete che cade, terzo giocatore, codice sbagliato, musica.
- `npm run avvia`: apre il gioco su http://localhost:5188

## Limiti
- I due servizi di messaggi e le anteprime di iTunes sono di altri e gratuiti: senza garanzia. Per farne un gioco pubblico servono un server proprio e i diritti sulla musica.

## Pubblicare
- `node strumenti/versione.mjs`, poi commit e push: GitHub Pages aggiorna in un paio di minuti. Il numero di versione si legge in "Come funziona" e deve essere uguale su tutti i telefoni.
