# Security and stage safety

Use [GitHub private vulnerability reporting](https://github.com/Davide-Aristipini/dmx-controller/security/advisories/new) for unsafe output, untrusted project data, permission problems and other security issues. Security fixes target the latest stable release.

Share the version, browser, OS, expected behavior, impact and a minimal reproduction using synthetic data and a mock port. Remove venue details, names, private show files, audio recordings and device identifiers. Keep sensitive details out of public issues until a fix and disclosure plan are ready.

- Use release files from this repository and verify `SHA256SUMS`. The console runs locally. Only open trusted project JSON; validation checks structure and addresses, and cannot determine whether a scene is safe for a venue.
- A selected port can transmit lighting commands. Grant serial and microphone permissions only as needed. Disconnect before replacing a project.
- The optional MCP process plans scenes in memory. It cannot access the active console or transmit DMX. Your assistant client may send prompts and project data to its provider.
- Browsers can throttle timers. Physical fixtures may retain output after USB loss. Maintain independent power isolation and emergency controls. Keep the area clear of moving heads and avoid flashing effects around sensitive audiences.
