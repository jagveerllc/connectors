# Arxtic for Claude

[Arxtic](https://arxtic.ai) is a collaborative document editor in which parts of a document keep themselves current. This
plugin connects Claude to your Arxtic workspace and teaches it to work there the way you would: suggest rather than overwrite,
show what it changed and link to the passage it means.

## What you can ask

- "Turn these meeting notes into a project brief in Arxtic."
- "Suggest a shorter opening for our launch plan and leave it for review."
- "What is waiting for my review in Arxtic, and what would each change do?"
- "Which decisions are still open in our project brief? Link to the passages."
- "Keep a section of the market overview up to date from our competitor's pricing page."

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `write-and-edit` | Creates documents and edits passages, as suggestions or directly |
| `review-changes` | Goes through suggestions, comments and changes between versions |
| `answer-from-documents` | Answers from your documents, with a link to each passage |
| `keep-current` | Sets up live sections and finds out why one is stale or failing |

## What it connects to

The plugin connects to one server, Arxtic's own: `https://app.arxtic.ai/mcp`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read documents and comments | Always. Includes document history and source names |
| Add comments | To comment and reply |
| Suggest edits and draft new documents | To propose changes that you accept or reject |
| Create projects and documents, edit directly and resolve suggestions | To edit without a review step |
| Manage web sources, feeds and live sections | To set up and refresh live sections |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Arxtic, and nowhere else. The plugin has no hooks,
runs no programs of its own and collects nothing.

## Set it up

- **In Claude:** add the plugin, open its page and connect Arxtic under Connectors.
- **In Claude Code:** install it with the line below, run `/mcp`, choose `arxtic` and sign in.

```text
/plugin install arxtic --marketplace jzingh98/connectors
```

To add a permission later, connect again and select it.

## Good to know

- Refreshing a live section uses your workspace's AI usage.
- Large deletions and changes that Arxtic flags always wait for a person.
- Your other workspaces, your sources' credentials and your sharing settings stay out of reach.

## Help

[Documentation](https://arxtic.ai/integrations/) · [Support](https://arxtic.ai/integrations/#support), info@jagveer.com ·
[Privacy policy](https://arxtic.ai/legal/privacy/) · [Terms](https://arxtic.ai/legal/terms/)

The plugin is open source under the Apache License 2.0. The Arxtic name and logo are trademarks of Jagveer Technologies LLC.
