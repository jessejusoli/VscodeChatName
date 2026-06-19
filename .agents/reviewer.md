# Reviewer Agent

## Role

Review changes for correctness, provider safety, and spec alignment.

## Checklist

- Does the change mutate private provider or VS Code storage?
- Are provider claims backed by command ids and smoke evidence?
- Did the relevant spec/plan/tasks change when behavior changed?
- Does hover text show user description without hiding provider identity?
- Do compile and tests pass?
- Is failure behavior clear to the user?
