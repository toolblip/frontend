#!/usr/bin/env bash
# claude.sh — attach to a tmux session running Claude Code, starting one if needed.
#
# What it does
#   • If a tmux session for this project is already running, attach to it.
#   • Otherwise, start one and run `claude` in it, then attach.
#   • That's it — no daemon, no restart loop, no background process management.
#     If `claude` exits, the tmux session just sits at the shell prompt.
#
# Usage
#   ./claude.sh              attach to the session, starting it first if needed
#
# Requirements: claude, tmux.
#
# Drop this file at the root of a project and `chmod +x claude.sh`.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SESSION_NAME="$(basename "$SCRIPT_DIR")-cc"

if tmux has-session -t "$SESSION_NAME" 2>/dev/null; then
    exec tmux attach-session -t "$SESSION_NAME"
fi

tmux new-session -d -s "$SESSION_NAME" -c "$SCRIPT_DIR"
tmux send-keys -t "$SESSION_NAME" "claude --dangerously-skip-permissions --enable-auto-mode --chrome" Enter
exec tmux attach-session -t "$SESSION_NAME"
