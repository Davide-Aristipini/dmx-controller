# DMX Pro Controller

[![Scarica la console](https://img.shields.io/github/downloads/Davide-Aristipini/dmx-controller/latest/dmx-controller.zip?label=ZIP%20downloads&color=6659c9)](https://github.com/Davide-Aristipini/dmx-controller/releases/latest/download/dmx-controller.zip)
[![Test](https://img.shields.io/github/actions/workflow/status/Davide-Aristipini/dmx-controller/ci.yml?branch=main&label=tests)](https://github.com/Davide-Aristipini/dmx-controller/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Davide-Aristipini/dmx-controller)](https://github.com/Davide-Aristipini/dmx-controller/releases/latest)
[![MIT](https://img.shields.io/badge/license-MIT-58627c)](LICENSE)

**Browser-based DMX512 lighting console.** Plan fixture addresses, preview three static looks and export a show offline. Connect a compatible USB adapter through Web Serial when you're ready. The interface is in Italian.

[Scarica la console](https://github.com/Davide-Aristipini/dmx-controller/releases/latest/download/dmx-controller.zip) · [Novità](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Codex CLI e Claude Code](docs/ASSISTANTS.md)

![Anteprima di sei PAR LED con la scena Aurora e la mappa dei 512 canali](docs/media/patch.png)

## Prova la console in un minuto

1. Scarica [dmx-controller.zip](https://github.com/Davide-Aristipini/dmx-controller/releases/latest/download/dmx-controller.zip), estrai **tutta** la cartella e apri `index.html` in Chrome o Edge per desktop. La console e gli stili funzionano offline.
2. Apri **Patch**. Imposta il numero di PAR LED, il primo canale e l'intensità delle scene.
3. Prova **Aurora**, **Tramonto** e **Oceano**. L'anteprima non trasmette valori DMX.
4. Con **Scarica JSON** salvi un progetto da riaprire in **Scene → Carica Progetto**. **Usa progetto** lo importa subito dopo la conferma, a porta scollegata.

Non serve hardware per provare le scene. L'anteprima mostra i colori in modo indicativo: l'ottica e la resa reale dipendono dalle fixture.

![Cambio di palette e intensità senza collegare la porta seriale](docs/media/palettes.gif)

## Indirizzi e fixture

L'universo contiene 512 canali. Sei PAR LED da sette canali con partenza 1 occupano gli indirizzi 1–42. La mappa mostra gli intervalli liberi e segnala quando l'ultima fixture oltrepassa il 512. La creazione manuale propone il primo spazio sufficiente e rifiuta le sovrapposizioni.

![Cambio del numero di PAR e dell'indirizzo iniziale, compreso il limite del canale 512](docs/media/addresses.gif)

| Profilo | Canali | Comandi principali |
| --- | ---: | --- |
| Testa mobile | 21 | Pan, tilt, dimmer, strobo, RGB anteriore e posteriore |
| Luce fissa | 8 | Dimmer, RGBW, ambra, UV, strobo |
| PAR LED | 7 | Dimmer, RGB, funzione e velocità |
| PAR RGB | 7 | Dimmer, strobo, effetto, velocità e RGB sui canali 5–7 |

Il generatore della scheda **Patch** usa il profilo PAR LED. Per gli altri profili, aggiungi le fixture dalla barra laterale. Due apparecchi con lo stesso numero di canali possono avere funzioni diverse: controlla la tabella del produttore.

## Dalla scena al palco

In **Controllo** scegli una fixture e regola i cursori. In **Scene** salva lo stato e assegna una scorciatoia. I progetti creati in Patch partono al buio: richiama `Q`, `W` o `E` per le tre scene preimpostate.

![Pannello di controllo di un PAR LED con dimmer, canali RGB ed effetti](docs/media/console.png)

In **Palco** scegli e posiziona le fixture. Trascina un punto per spostarlo. Le scene aggiornano i colori della pianta. **Chase** gestisce le sequenze; **Music** e il microfono offrono la sincronizzazione audio. Il generatore di scene integrato usa preset locali.

![Vista del palco con sei PAR LED richiamati dalla scena Aurora](docs/media/stage.png)

### Comandi rapidi

| Tasto | Azione |
| --- | --- |
| `Ctrl+S` | Salva scena |
| `1`–`7` | Colori globali |
| `8` | Strobo, se supportato dal profilo |
| `9` oppure `B` | Blackout delle fixture |
| `F` | Piena intensità |
| `Spazio` / `S` | Tap tempo / sincronizzazione; nella scheda Chase: play-pausa / stop |
| `Esc` oppure `F1` | Stop software |
| `F2` / `F3` | Panic reset / reset sistema |

Le scorciatoie di scena accettano lettere, escluse `B`, `F` e `S`. La scheda Patch limita le scorciatoie durante la progettazione. Alcuni tasti funzione possono essere intercettati dal browser.

## Uscita Web Serial

1. Verifica gli indirizzi e la modalità DMX sul dispositivo. Il riferimento del progetto è il cavo DSD TECH SH-RS09B. Verifica la compatibilità del tuo adattatore con il controllo del segnale BREAK.
2. Usa un contesto sicuro in Chrome o Edge. Se `file://` non consente l'accesso, esegui `python -m http.server 8080 --bind 127.0.0.1` dalla cartella estratta e apri `http://127.0.0.1:8080`.
3. Seleziona **Connetti**, scegli la porta e prova una fixture con intensità ridotta. Tieni la pagina attiva.

La console invia un byte iniziale zero e 512 valori a 250000 baud, 8N2. L'intervallo predefinito è 30 ms. Il browser, il sistema operativo e l'adattatore possono alterare la cadenza. La perdita del collegamento può lasciare l'ultima scena attiva. **Lo stop software non sostituisce un arresto fisico.** Evita strobo e movimenti in ambienti non predisposti.

## Progetti e assistenti

Il browser conserva fixture, scene, posizioni e scorciatoie in `localStorage`. Usa **Scene → Salva Progetto** per il backup JSON. Esporta prima di sostituire un progetto o cambiare browser. I file audio e le sequenze Chase hanno una gestione separata.

Con [Codex CLI e Claude Code](docs/ASSISTANTS.md) puoi calcolare gli indirizzi e generare un progetto JSON tramite MCP. L'assistente lavora separatamente dalla console; l'importazione richiede la tua conferma.

## Contribuisci

[Guida di sviluppo](CONTRIBUTING.md) · [Sicurezza](SECURITY.md) · [Segnala un problema](https://github.com/Davide-Aristipini/dmx-controller/issues/new/choose) · [Roadmap](ROADMAP.md)

Il badge conta i download dello ZIP su GitHub. La console non raccoglie telemetria di installazione.

[Licenza MIT](LICENSE) · [Componenti di terze parti](THIRD_PARTY_NOTICES.md)
