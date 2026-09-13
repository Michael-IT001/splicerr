# Splicerr v1.15.5 — Correzione reset filtro BPM

- Cancellando il BPM esatto o un intervallo, vengono azzerati tutti e tre i filtri (BPM, minimo e massimo): Any BPM torna a eseguire la ricerca senza vincoli di tempo.
- Il campo legge subito il valore aggiornato dell’input, evitando il ritardo di un carattere rispetto al binding Svelte.
- Il filtro BPM vuoto viene inviato esplicitamente come null.

Include tutte le migliorie della 1.15.4. Bridge invariato, non occorre reinstallarlo se già aggiornato alla 1.15.2 o successiva.

DMG macOS Apple Silicon, firma ad-hoc, non notarizzato. Solo compilazione e verifica di integrità del pacchetto; nessun test applicativo o DAW eseguito, come richiesto.
