# Ayrport for Claude

[Ayrport](https://ayrport.com) publishes browser games, stories, poems, graphics and music. This plugin connects Claude to
your Ayrport workspace and teaches it what works there, so that a game made in a chat starts, fits a phone and keeps its
progress, and a poem keeps its line breaks.

## What you can ask

- "Make a small puzzle game I can play with one finger and save it on Ayrport."
- "Save the poem we just wrote on Ayrport and show me the preview."
- "Write a short interactive story with three endings and put it on Ayrport as a private draft."
- "Draw a cover for my game and add these two screenshots."
- "Make the boat in my game faster, and add a scoreboard for the best time."
- "How many people played my game or heard my song this month?"
- "Publish it for people with the link."

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `make-a-game` | Makes games that run in Ayrport's player, changes them, and gives them a cover, screenshots and scoreboards |
| `save-a-work` | Edits private Studio projects with separate consent and saves self-contained v3 releases |
| `publish-a-title` | Publishes, updates and takes down titles, edits listings and reads statistics |

## What it connects to

The plugin connects to one server, Ayrport's own, at `app.ayrport.com`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read the catalog and workspace details | Always. Includes statistics for titles you can edit |
| Create and edit titles | Save inactive v3 releases and read existing release files |
| Private project access, plus write | Read and change Studio source after you select this additional permission |
| Publish and unpublish titles | To change what others can see |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

The assistant receives any source it reads. Connect only a workspace whose contents you are comfortable sharing with the provider. The plugin checks for Ayrport release schema 3 before using the new tools. Earlier grants require a fresh authorization for private project access.

## Set it up

Add the plugin in Claude, open its page and connect Ayrport under Connectors. To add a permission later, connect again and
select it.

## Good to know

- Everything starts as a private draft. Claude publishes only when you ask, and only to the audience you name.
- Claude can set the price of a draft when you name one. It goes on sale only when you publish it yourself in Ayrport's Creator studio.
- To save works you need an editor role in the workspace, and uploads count toward its storage.
- Include any SDK files you use in the build. See the [Ayrport artifact guide](https://github.com/jagveerllc/ayrport/blob/main/docs/artifacts.md).
