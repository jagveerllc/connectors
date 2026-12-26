# Chaox for Claude

[Chaox](https://chaox.io) is where people write simulations in plain Python, run them, check what they did and share them.
This plugin connects Claude to your Chaox workspace and teaches it to write models that can be checked, to plan experiments that
answer the question with few runs, and to read results without overstating them.

## What you can ask

- "Build a simulation of a coffee shop queue with two baristas and save it in Chaox."
- "How many tellers do we need so that nobody waits longer than five minutes?"
- "When did the queue in my latest run first grow past ten people?"
- "Why do these two runs differ?"

## Skills

Claude uses them by itself when they fit.

| Skill | What it does |
| --- | --- |
| `build-a-simulation` | Writes or changes a simulation and saves it privately |
| `run-experiments` | Plans runs and sweeps and proposes them for your approval |
| `read-results` | Looks up, compares and explains recorded results |

## What it connects to

The plugin connects to one server, Chaox's own, at `app.chaox.io`. You sign in with a Jagveer account, which is free
to create, choose one workspace and select what Claude may do there:

| Permission | What it is for |
| --- | --- |
| Read simulations and results | Always. Input files and logs stay in Chaox |
| Read saved simulation code | To explain and change code |
| Create and edit private simulations | To save code |
| Propose runs and parameter sweeps | You approve each one in Chaox before it starts |

A connection lasts up to 30 days. You can end it at any time under
[Connected apps](https://account.jagveer.com/account/connections) in your account.

What Claude reads and writes through the connection goes between Claude and Chaox, and nowhere else. The plugin itself
runs nothing on your computer and collects nothing.

## Set it up

Add the plugin in Claude, open its page and connect Chaox under Connectors. To add a permission later, connect again and
select it.

## Good to know

- Runs on the server count toward your workspace's usage, and each needs your approval in Chaox.
- Chaox checks code when it saves a simulation. Claude can help you fix reported problems. Press **Check** in Chaox
  to try the program before committing to a run. The
  [walkthrough](https://chaox.io/docs/model-walkthrough/) shows how to build and test one step by step.
- Claude can't publish simulations or add data files. You do that in Chaox.

## Help

[Documentation](https://chaox.io/integrations/) · [Support](https://chaox.io/integrations/#support), info@jagveer.com ·
[Privacy policy](https://chaox.io/legal/privacy/) · [Terms](https://chaox.io/legal/terms/)

The plugin is open source under the Apache License 2.0. The Chaox name and logo are trademarks of Jagveer Technologies LLC.
