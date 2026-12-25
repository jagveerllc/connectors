# Biostox for Claude

[Biostox](https://biostox.ai) brings together clinical studies, FDA approvals and dates, research awards, company filings,
papers and news from public sources. This plugin connects Claude to it and teaches Claude to research with these records: which
question needs which tool, how to tell a planned date from a reported result, and to link the source of every claim.

## What you can ask

- "Which cystic fibrosis trials have a readout coming up? Link to the registry records."
- "Compare two companies by pipeline, upcoming dates and cash."
- "What changed for the companies I follow since last week?"
- "Which trials for ulcerative colitis are recruiting near Boston?"
- "Who gets NIH money for base editing, and for what?"

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `research-a-topic` | Researches a drug, disease, target or field from the original records |
| `compare-companies` | Looks at one company or compares up to five |
| `track-what-changed` | Catches up on what you follow, and sets up follows and saved views |
| `find-trials` | Finds trials that recruit near a place |

## What it connects to

The plugin connects to one server, Biostox's own: `https://app.biostox.ai/mcp`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read research, follows and saved views | Always. Includes your personal updates in this workspace |
| Manage your follows and mark updates reviewed | To follow, unfollow and tick off updates |
| Save views | To save a search. In a Team, its members can see it |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Biostox, and nowhere else. The plugin has no hooks,
runs no programs of its own and collects nothing.

## Set it up

- **In Claude:** add the plugin, open its page and connect Biostox under Connectors.
- **In Claude Code:** install it with the line below, run `/mcp`, choose `biostox` and sign in.

```text
/plugin install biostox --marketplace jzingh98/connectors
```

To add a permission later, connect again and select it.

## Good to know

- For research only. It is not medical advice and not investment advice.
- The records come from public registries and filings and can be late or incomplete. Check the linked source before you
  rely on one.
- Licensed market prices stay in the Biostox app.

## Help

[Documentation](https://biostox.ai/integrations/) · [Support](https://biostox.ai/integrations/#support), info@jagveer.com ·
[Privacy policy](https://biostox.ai/legal/privacy/) · [Terms](https://biostox.ai/legal/terms/)

The plugin is open source under the Apache License 2.0. The Biostox name and logo are trademarks of Jagveer Technologies LLC.
