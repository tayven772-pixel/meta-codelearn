# ArcDrop

ArcDrop is a Minecraft add-on and general file workspace.

## Current preview
- Responsive dashboard UI.
- Local file selection and drag/drop.
- Shows selected file names, types, and sizes.
- Save and remove actions for files selected in the current browser session.
- Realm Sync and AI Team concept panels.
- YouTube search shortcut for Bedrock add-on tutorials.

## Important limitations
This first deployment is a UI preview, not a persistent file-hosting service. Files are held in browser memory only; refreshing or closing the page clears them. The Save action downloads a locally selected file. It does not create a public share link.
Cloud storage needs a configured storage provider and secure server-side upload endpoint. Microsoft does not provide a documented public API for a third-party website to silently edit a Realm; Realm Sync will need a supported client transfer workflow.

## Deploy
This folder is intended to be the root directory of a separate Vercel project. It is static HTML and needs no build step.
