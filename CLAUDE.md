# Working in this repo

## Use light models for simple work

Save the owner's usage: send simple, well-defined work to a lighter model.

- **Haiku**: mechanical work. Copying files, pushing, renaming, small text edits in docs, checking git state, running the regen scripts.
- **Sonnet**: clear tasks with a known fix. A small bug, one value or color, a README line for a new prop, a preview page that follows an existing pattern.
- **Your own model**: design and motion work, new components, changes across several files, anything where the right result is not obvious yet.

How:
- Inside a session, use a subagent (the Agent tool) with `model: "haiku"` or `model: "sonnet"` and a precise brief: the files, the change, what done looks like. Check its result before reporting it.
- Starting a separate session for a simple task: pass a lighter `model`.
- When the owner opens a new chat for something simple, remind them in one line that they can pick Sonnet or Haiku in the app's model selector.

## Keep sessions short

Long chats cost more per message. When a task is done and the next one is unrelated, suggest a new chat. Do not re-read whole files when an excerpt is enough.
