# Ayrport for Claude

[Ayrport](https://ayrport.com) publishes browser games, stories, poems, graphics and music. This plugin connects Claude to
your Ayrport workspace and teaches it what works there, so that a game made in a chat starts, fits a phone and keeps its
progress, and a poem keeps its line breaks.

## What you can ask

- "Make a small puzzle game I can play with one finger and save it on Ayrport."
- "Save the poem we just wrote on Ayrport and show me the preview."
- "Write a short interactive story with three endings and put it on Ayrport as a private draft."
- "How many people played my game this month?"
- "Publish it for people with the link."

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `make-a-game` | Makes games that run in Ayrport's player, and fixes the ones that don't |
| `save-a-work` | Saves stories, poems, pictures, drawings and tracks as private drafts |
| `publish-a-title` | Publishes, updates and takes down titles, edits listings and reads statistics |

## What it connects to

The plugin connects to one server, Ayrport's own: `https://app.ayrport.com/mcp`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read the catalog and workspace details | Always. Includes statistics for titles you can edit |
| Create and edit games, stories, poems, graphics and tracks | To save private drafts and new versions |
| Publish and unpublish titles | To change what others can see |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Ayrport, and nowhere else. The plugin has no hooks,
runs no programs of its own and collects nothing.

## Set it up

- **In Claude:** add the plugin, open its page and connect Ayrport under Connectors.
- **In Claude Code:** install it with the line below, run `/mcp`, choose `ayrport` and sign in.

```text
/plugin install ayrport --marketplace jzingh98/connectors
```

To add a permission later, connect again and select it.

## Good to know

- Everything starts as a private draft. Claude publishes only when you ask, and only to the audience you name.
- To save works you need an editor role in the workspace, and uploads count toward its storage.
- The plugin holds a copy of Ayrport's game SDK (`skills/make-a-game/ayrport.v2.js`, Apache-2.0). Claude copies it into
  a game that keeps progress. It runs in that game, not on your computer.
- For files that a chat can't pass on, Ayrport gives a link that works for an hour. You add the file there, or Claude
  sends it to Ayrport with `curl` where it has a shell.

## Help

[Documentation](https://ayrport.com/integrations/) · [Support](https://ayrport.com/integrations/#support), info@jagveer.com ·
[Privacy policy](https://ayrport.com/legal/privacy/) · [Terms](https://ayrport.com/legal/terms/)

The plugin is open source under the Apache License 2.0. The Ayrport name and logo are trademarks of Jagveer Technologies LLC.
