# FS — Figma Scrapper

[Version française](https://connected-mate.github.io/figma-scrapper/) · [English](https://connected-mate.github.io/figma-scrapper/en/)

FS relie Figma Desktop aux agents de code via MCP ou le terminal. Ton agent lit les calques, récupère les ressources par petits lots, reprend un transfert interrompu et compare le rendu du code à la maquette.

1. Copie le [prompt d’installation](https://connected-mate.github.io/figma-scrapper/#installation) dans ton agent local. Avec un terminal et le contrôle du bureau, il installe le plugin, connecte le fichier et vérifie que Figma répond.
2. Sélectionne une frame dans Figma, puis donne le [deuxième prompt](https://connected-mate.github.io/figma-scrapper/#selection) à ton agent. FS se connecte automatiquement au lancement. Garde le plugin ouvert et utilise FR ou EN pour traduire tout le panneau. **Déconnecter** coupe l’accès.

Pour reprendre une session, lance `node fs.mjs context --quick` ou appelle `fs_context` avec `quick: true`. Une lecture fournit l’identifiant de session, la page, la sélection et le temps de réponse. Si plusieurs fichiers sont connectés, précise le `fileId` fourni par `fs_files`.

Le [prompt de nettoyage](https://connected-mate.github.io/figma-scrapper/#prompt-cleanup) complète le deuxième prompt. Les comparaisons MCP restent en mémoire par défaut et le dossier de sortie limite les ressources à 256 Mio.

La connexion donne un accès en lecture au fichier choisi. Le cadrage est facultatif. La démonstration utilise un fichier fictif. Le site ne reçoit aucune donnée de ta maquette.

## English

FS connects Figma Desktop to coding agents over MCP or the command line. Agents can inspect layers, retrieve assets in batches, resume transfers and compare their implementation with live Figma renders.

1. Paste the [setup prompt](https://connected-mate.github.io/figma-scrapper/en/#installation) into your local coding agent. With terminal and desktop control, it installs FS, connects your file and verifies that the plugin responds.
2. Select a frame and give the [second prompt](https://connected-mate.github.io/figma-scrapper/en/#selection) to your agent. FS connects automatically when launched. Keep the plugin open. Use FR or EN to switch the whole panel. Disconnect to end access.

Run `node fs.mjs context --quick` or call `fs_context` with `quick: true` to resume. One read returns the session ID, page, selection and round-trip time. With multiple designs connected, pass the correct `fileId` from `fs_files`.

The [cleanup prompt](https://connected-mate.github.io/figma-scrapper/en/#prompt-cleanup) is included in prompt 2. MCP comparisons stay in memory by default. FS allows up to 256 MiB of assets per output folder.

FS grants read access to the chosen file. Changing the viewport is optional. The demo uses a sample file. This website receives no design data.

[Démo vidéo](https://connected-mate.github.io/figma-scrapper/#demo) · [Video demo](https://connected-mate.github.io/figma-scrapper/en/#demo) · [Dry Gin by Michael Ramir C.](https://mixkit.co/free-stock-music/acid-jazz/) · [Mixkit license](https://mixkit.co/license/modal/musicFree/)

[Guide MCP et terminal](agents.md) · [MCP and CLI guide](en/agents.md) · [SHA-256](fs.sha256) · [Agent licenses](licences-agent.txt) · [Plugin licenses](licences-plugin.txt)
