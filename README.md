# JARVIS — Personal Command System (v0.1)

An original, mobile-first starter project. This is a real first prototype, not a finished autonomous assistant.

## What works now
- Mobile-first JARVIS interface.
- Local task list, notes and client-name list.
- Basic text command parser.
- Optional browser speech recognition where supported.
- Phone-number command opens the iPhone phone handler for the user to review and initiate.
- Local browser storage and basic offline caching.

## What does not work yet
- It does not have a general-purpose AI model connected.
- It cannot answer arbitrary questions reliably or execute arbitrary code.
- It cannot intercept incoming cellular calls or control other iPhone apps freely.
- It does not connect to business accounts, email or messaging yet.
- Data is stored in the current browser on this device; it is not synced or backed up.

## Publish using GitHub Pages from an iPhone
1. Sign in to GitHub in Safari.
2. Create a new **public** repository named `jarvis`.
3. Upload the contents of this folder (not the ZIP file itself) to the repository root.
4. Open repository **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Open the Pages URL in Safari.
8. In Safari, use Share → Add to Home Screen.

## Security
Never put passwords, private API keys, access tokens or customer secrets in this repository or frontend JavaScript. A public GitHub Pages site exposes its code to everyone. Future private integrations need a secure backend and proper authorization.

## Planned architecture
- `core`: command understanding, planning and task state.
- `tools`: explicit, permission-scoped actions.
- `connectors`: separately authorized service integrations.
- `memory`: user-controlled storage and export.
- `voice`: speech input/output.
- `mobile`: iOS-friendly interface and supported native actions.

## Development principle
Every new capability is an explicit tool with a clear permission boundary. Destructive, financial, messaging and calling actions should require user confirmation.