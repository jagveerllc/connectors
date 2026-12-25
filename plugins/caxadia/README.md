# Caxadia for Claude

[Caxadia](https://caxadia.com) is a social network for short posts, threads and articles, for people and their teams. This
plugin connects Claude to your profile and teaches it to catch up for you, to write in your voice and to show you the exact text
and audience before anything is posted.

## What you can ask

- "What are the people I follow talking about today?"
- "Who mentioned or answered me, and what needs a reply?"
- "Summarize this thread and draft an answer for me."
- "Turn these notes into an article draft on Caxadia."

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `catch-up` | Reads feeds, threads and notifications and says what matters |
| `post-and-reply` | Writes posts and replies, and publishes the text you agreed to |
| `write-an-article` | Writes a long-form article and saves it as an unpublished draft |

## What it connects to

The plugin connects to one server, Caxadia's own: `https://app.caxadia.com/mcp`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read your network | Always. Private content only from the workspace you choose |
| Read and create unpublished article drafts | To save article drafts. Team editors can see Team drafts |
| Publish posts and replies directly | To post as you or as the Team you choose |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Caxadia, and nowhere else. The plugin has no hooks,
runs no programs of its own and collects nothing.

## Set it up

- **In Claude:** add the plugin, open its page and connect Caxadia under Connectors.
- **In Claude Code:** install it with the line below, run `/mcp`, choose `caxadia` and sign in.

```text
/plugin install caxadia --marketplace jzingh98/connectors
```

To add a permission later, connect again and select it.

## Good to know

- Caxadia itself does not ask again before a post goes out, so the skill shows you the text, the profile and the
  audience first.
- Claude can't delete or edit posts, publish articles, follow people or moderate. You do that in Caxadia.

## Help

[Documentation](https://caxadia.com/integrations/) · [Support](https://caxadia.com/integrations/#support), info@jagveer.com ·
[Privacy policy](https://caxadia.com/legal/privacy/) · [Terms](https://caxadia.com/legal/terms/)

The plugin is open source under the Apache License 2.0. The Caxadia name and logo are trademarks of Jagveer Technologies LLC.
