# pi-working-run-timer

A small [pi](https://github.com/earendil-works/pi-coding-agent) extension that shows elapsed agent run time in the TUI `Working` indicator.

It changes the default working message from:

```text
Working...
```

to:

```text
Working 00:12
```

## Install

Install globally from GitHub over SSH:

```bash
pi install git:git@github.com:lacoroze/pi-working-run-timer.git
```

Or add it to `~/.pi/agent/settings.json`:

```json
{
  "packages": [
    "git:git@github.com:lacoroze/pi-working-run-timer.git"
  ]
}
```

Then restart pi or run `/reload`.

## Development

The extension entrypoint is:

```text
src/index.ts
```

It uses `agent_start`, `agent_end`, and `session_shutdown` events to update and reset the working message safely.
