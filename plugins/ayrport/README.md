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
| `save-a-work` | Saves stories, poems, pictures, songs and films as private drafts, and edits projects in Ayrport Studio |
| `publish-a-title` | Publishes, updates and takes down titles, edits listings and reads statistics |

## What it connects to

The plugin connects to one server, Ayrport's own, at `app.ayrport.com`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read the catalog and workspace details | Always. Includes statistics for titles you can edit |
| Create and edit multimedia artifacts | To save private drafts and new versions, and to read what is in your own titles so that Claude can change them |
| Read and change private Studio projects | To work on the source of a project in Studio, when your Ayrport has projects. It also needs the permission above |
| Publish and unpublish titles | To change what others can see |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Ayrport, and nowhere else. The plugin itself
runs nothing on your computer and collects nothing.

## Set it up

Add the plugin in Claude, open its page and connect Ayrport under Connectors. To add a permission later, connect again and
select it.

## Good to know

- Everything starts as a private draft. Claude publishes only when you ask, and only to the audience you name.
- Claude can set the price of a draft when you name one. It goes on sale only when you publish it yourself in Ayrport's Creator studio.
- To save works you need an editor role in the workspace, and uploads count toward its storage.
- Every title is one `.ayr` file of the open [Ayrport format](https://ayrport.org/), which plays elsewhere too. Claude sends the parts,
  and Ayrport packs them. What needs photos, sound or film comes as such a file.
- A game keeps progress with the format's [SDK](https://ayrport.com/docs/game-services/). Ayrport adds it to a game that Claude saves as
  text.
- For files that a chat can't pass on, Ayrport gives a link that works for an hour, and you add the file there. It works without
  signing in, so whoever has the link can add the file: don't pass it on.
- The [engine guide](https://ayrport.com/docs/engines/) has the export settings for Unity, Godot and others.

## Help

[Documentation](https://ayrport.com/integrations/) · [Support](https://ayrport.com/integrations/#support), info@jagveer.com ·
[Privacy policy](https://ayrport.com/legal/privacy/) · [Terms](https://ayrport.com/legal/terms/)

The plugin is open source under the Apache License 2.0. The Ayrport name and logo are trademarks of Jagveer Technologies LLC.
