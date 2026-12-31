# Jagveer plugins for Claude

A plugin for each app from [Jagveer](https://jagveer.com). Each one connects Claude to the app and adds a few skills that teach
Claude to use it well.

| Plugin | What it does |
| --- | --- |
| [Arxtic](plugins/arxtic/README.md) | Write, edit and review documents in Arxtic, answer questions from them and keep sections current from web pages and feeds. |
| [Ayrport](plugins/ayrport/README.md) | Make games, stories, poems, graphics and music with Claude, save them on Ayrport as private drafts and publish them when you say so. |
| [Biostox](plugins/biostox/README.md) | Research drugs, trials and biotech companies in Biostox, with a source for every claim, and follow what changes. |
| [Caxadia](plugins/caxadia/README.md) | Catch up on Caxadia, the social network, write posts and replies, and draft articles. |
| [Chaox](plugins/chaox/README.md) | Write Python simulations for Chaox, plan runs and parameter sweeps that you approve, and explain the recorded results. |
| [Xygnal](plugins/xygnal/README.md) | Find communities, events and conversations where your product could help, draft the outreach and review what came of it in Xygnal. |

## Install

In Claude Code, add the marketplace once, then install the plugin for the app you use. For example, to install Arxtic, run

```text
/plugin marketplace add jagveerllc/connectors
/plugin install arxtic@jagveer
/reload-plugins
```

Run `/mcp`, choose the app and sign in. Pick a workspace and review the permissions. You can revoke access in
**Your account → Connected apps**. Each app's README explains its permissions.

These plugins connect to the hosted apps. If you run your own installation, use
[your app's MCP address](https://github.com/jagveerllc/accounts/blob/main/docs/connectors.md#client-registration-and-authorization).

## What is in here

```text
plugins/<app>/
  .claude-plugin/plugin.json   name, version and links
  .mcp.json                    the address of the app's server
  skills/<skill>/SKILL.md      what Claude reads when the skill fits
  README.md                    what the plugin does, for people
```

The apps themselves aren't in this repository.

## Change a plugin

- A skill names the server's tools, their arguments and the permissions as the app shows them. When one of these changes in the
  app, change the skill too.
- A plugin holds only Markdown, JSON and its icon, and its text has no install steps, shell commands or names of settings files:
  Claude's directory refuses those. Links go into the plugin's README, not into a skill.
- Check with `claude plugin validate --strict plugins/<app>`, and try the plugin with `claude --plugin-dir plugins/<app>`.
- Raise `version` in `plugin.json` with every change, or people who have the plugin don't get it.

- `python3 -I scripts/validate.py` checks all of them. With the full ID of an earlier commit it also checks that every plugin you
  changed since then has a higher version.
- An icon is the app's 180 × 180 `apple-touch-icon.png` from [the shared brand files](https://github.com/jagveerllc/packages/tree/main/shared/brands).
  `tools/repos.py sync` in that repository copies the icons and the code of conduct here.

[CONTRIBUTING.md](CONTRIBUTING.md) says how to send a change, and [SECURITY.md](SECURITY.md) how to report a vulnerability.
Questions and problems: info@jagveer.com.

## License

[Apache License 2.0](LICENSE), see [NOTICE](NOTICE). The names and logos of the apps are trademarks of Jagveer Technologies LLC:
[TRADEMARKS.md](TRADEMARKS.md) says how you may use them.
