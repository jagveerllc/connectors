# Xygnal for Claude

[Xygnal](https://xygnal.ai) finds communities, events and conversations where your product could help. This plugin connects
Claude to your Xygnal workspace and teaches it to choose a few good opportunities and say why, to write texts that fit the place,
and to read results without claiming more than they show.

## What you can ask

- "Which events and communities fit my product best right now? Link to the evidence."
- "Draft a talk proposal for the top opportunity. Don't send anything."
- "The meetup accepted my talk. Record it, it took me 30 minutes."
- "Compare my campaign results this month and tell me what was entered by hand."

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `triage-opportunities` | Goes through matches, recommends a few and records your decisions |
| `plan-outreach` | Turns an opportunity into a task with a ready text |
| `review-results` | Records outcomes and compares campaigns |

## What it connects to

The plugin connects to one server, Xygnal's own: `https://app.xygnal.ai/mcp`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read products, opportunities and results | Always. Contact details stay private |
| Add signals and review opportunities | To qualify, dismiss and add matches |
| Draft actions | To save tasks with their text |
| Record outcomes | To note what came of a task |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Xygnal, and nowhere else. The plugin has no hooks,
runs no programs of its own and collects nothing.

## Set it up

- **In Claude:** add the plugin, open its page and connect Xygnal under Connectors.
- **In Claude Code:** install it with the line below, run `/mcp`, choose `xygnal` and sign in.

```text
/plugin install xygnal --marketplace jzingh98/connectors
```

To add a permission later, connect again and select it.

## Good to know

- Claude can't send or publish anything from Xygnal. You send it yourself, or approve it in the app.
- The evidence comes from public pages and can be out of date. Check the original before you act.

## Help

[Documentation](https://xygnal.ai/integrations/) · [Support](https://xygnal.ai/integrations/#support), info@jagveer.com ·
[Privacy policy](https://xygnal.ai/legal/privacy/) · [Terms](https://xygnal.ai/legal/terms/)

The plugin is open source under the Apache License 2.0. The Xygnal name and logo are trademarks of Jagveer Technologies LLC.
