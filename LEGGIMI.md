# Chi la sa?

Quiz da due a otto giocatori (o da soli) con pedine e percorso, ognuno dal suo telefono.

## In breve
- L'app è la cartella `docs`. Nessun account, nessuna installazione, nessun costo.
- Chi crea la partita tiene le regole sul suo telefono; gli altri ricevono una copia. I messaggi passano, cifrati con il codice della partita, da due servizi pubblici gratuiti (HiveMQ ed EMQX). Se uno cade resta l'altro.
- Serve internet. Se un telefono si spegne la partita si ferma e poi riprende.

## Cambiare i contenuti
- Domande: `strumenti/domande.txt` e tutti i file in `strumenti/nuove` (domanda, giusta, tre sbagliate, nota). Canzoni: `strumenti/canzoni.txt`. Foto: `strumenti/immagini.txt`. Loghi: `strumenti/loghi.txt`. Film, frasi e rebus: `docs/js/film.js`; disegni dei film: `docs/js/scene.js`.
- Dopo una modifica: `node strumenti/scarica-canzoni.mjs` o `node strumenti/scarica-immagini.mjs` se servono, poi `node strumenti/crea-banca.mjs`.
- Controllo delle domande (forma, lunghezze, doppioni): `node strumenti/controlla.mjs`, con il nome di un file per vedere solo quello. Domande aggiunte il 31/12/2026: `gen-a` ... `gen-g` in `strumenti/nuove`.
- App installabile (01/01/2027): pulsante "Scarica l'app" nella schermata iniziale; `docs/sw.js` tiene la copia sul telefono per giocare da soli senza internet e lo scrive `strumenti/versione.mjs` partendo da `strumenti/sw-modello.js` (non modificarlo a mano). In locale la copia si accende solo con http://localhost:5188/?app.
- Penitenze e domande "Voi due": `docs/js/testi.js`.
- Mini giochi: testi (bluff, "chi di noi", cose da ordinare, "solo tu") in `docs/js/giochi-testi.js`, regole e punti in `docs/js/giochi.js`, schermate in `docs/js/schermo-giochi.js`. Gli otto aggiunti dopo (A occhio, Cerchio perfetto, Orologio in testa, Trova l'intruso, Colori bugiardi, Coppie, Ripeti con me, Parole mischiate) stanno in `docs/js/giochi-nuovi.js` e `docs/js/schermo-nuovi.js`. I nove del 31/12/2026 (Da 1 a 16, Conta le pecore, Labirinto, Cosa manca?, Il nuraghe, Freccette, Vero o falso lampo, Parola nascosta, Corri, asinello!) in `docs/js/giochi-altri.js` e `docs/js/schermo-altri.js`. Gli otto di "Chi resiste?" (Lupi nell'orto, Muretto a secco, Salta, asinello!, Vola, fenicottero!, Il trenino, Grandine, Tienili su!, L'isola contesa) in `docs/js/giochi-vita.js` (regole e simulazioni, con le difficoltà nelle funzioni `cresce`) e `docs/js/schermo-vita.js` (disegni e comandi).
- Parole da disegnare: `docs/js/parole.js`. Categorie e gruppi: `docs/js/mazzo.js`.

## Prove
- `npm test`: regole, equilibrio, domande, collegamento.
- `npm run giro`: due telefoni finti giocano una partita per ogni modo (con `N=4` sono quattro, con `N=8` otto).
- `node strumenti/prova-guai.mjs`: rete che cade, terzo giocatore, codice sbagliato, musica.
- `npm run avvia`: apre il gioco su http://localhost:5188

## Limiti
- I due servizi di messaggi e le anteprime di iTunes sono di altri e gratuiti: senza garanzia. Per farne un gioco pubblico servono un server proprio e i diritti sulla musica.

## Pubblicare
- `node strumenti/versione.mjs`, poi commit e push: GitHub Pages aggiorna in un paio di minuti. Il numero di versione si legge in "Come funziona" e deve essere uguale su tutti i telefoni.

## Torneo
Da 4 a 16 persone, codice di sei lettere. Regole in `docs/js/torneo.js`; ogni girone è una partita normale con il suo codice, il tabellone sta sul telefono di chi organizza.
- Gironi: da due a quattro, proposti in base a quanti siete (in 12: tre da 4). In finale vanno i primi; i posti che avanzano ai migliori dopo di loro (più vicini alla bandierina, poi più risposte giuste, poi meno sbagli).
- Chi arriva tardi nel girone parte dalla casella dell'ultimo. Un girone bloccato si chiude con i punti fatti o si rifà. Un finalista assente può lasciare il posto.
- Prove: `node strumenti/prova-torneo.mjs` (con `N=12` telefoni), `node strumenti/prova-torneo-guai.mjs`.
