# Splicerr v1.15.6 — Ricerca e reattività

- **Tonalità:** nuove opzioni **Major keys** e **Minor keys**, per filtrare tutte le tonalità maggiori o minori senza selezionare una nota. Restano disponibili le tonalità specifiche e **Any key**.
- **Tipi di suono:** scegliendo un nuovo tag Instrument (ad esempio kicks dopo hats o snares), viene sostituito il precedente tipo di suono. Generi e altri attributi restano selezionati. Prima l'app richiedeva che ogni risultato avesse contemporaneamente tutti gli strumenti selezionati, riducendo impropriamente i risultati.
- **Filtri visibili:** i tag selezionati restano sempre visibili e rimovibili, anche quando la ricerca non restituisce risultati o il servizio non li include nel riepilogo. **Clear tags** azzera i tag.
- **Liste più leggere:** vengono montate solo le righe visibili e quelle immediatamente vicine, anche nelle collezioni. Conservati selezione, navigazione da tastiera, apertura pack, menu e trascinamento.
- **Waveform:** caricamento solo quando visibili, cache in memoria limitata a 128 tracciati, richieste condivise e al massimo quattro download contemporanei. Le richieste fuori vista vengono cancellate e i tracciati hanno una complessità limitata.
- **Ricerca e scorrimento:** richieste identiche simultanee condivise; fine della paginazione rispettata; retry della pagina fallita corretto; risposte obsolete ignorate; risultati duplicati eliminati.
- **Altre correzioni:** altezza del pannello tag aggiornata dopo una ricerca o un ridimensionamento; sincronizzazione del campo BPM con i reset esterni; ordinamento coerente dopo il cambio criterio; salvataggi delle collezioni serializzati; listener dei menu pack attivi solo quando servono; animazione DAW sospesa quando inattiva o in background; rimossi pulsanti annidati dai tag e dalle righe.
- **Controlli di sviluppo:** corretto l'errore TypeScript sull'input e la generazione delle dichiarazioni del renderer, così il controllo resta valido anche dopo una compilazione. Nuovo comando `pnpm test:search` per le regressioni della ricerca e delle waveform.

## Verifiche

- Servizio Splice reale, tramite WebKit: `decap` **3.273** risultati; `kicks` **366**; `kicks + hats` o `kicks + snares` **2**; solo maggiori **34**, solo minori **209**; `C# minor` **3**. Conteggi rilevati il 4 ottobre 2026, soggetti a variazioni del catalogo.
- Controllo Svelte/TypeScript, test mirati della ricerca/cache/cancellazione, compilazione macOS e verifica del pacchetto. Il controllo conserva sei avvisi CSS preesistenti relativi a `@apply`.
- Interfaccia verificata in preview locale con risposte registrate dal servizio e liste sintetiche: cambio tipo di suono, tonalità e scorrimento con numero di righe montate limitato. Nessuna prova di ascolto o in una DAW reale.

DMG macOS **Apple Silicon**, firma ad-hoc, non notarizzato. Bridge e motori audio invariati; non occorre reinstallare il Bridge se già aggiornato per le precedenti release.

Include le correzioni delle release precedenti. Crediti agli autori originali di Splicerr e alle librerie incluse.
