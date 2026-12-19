# `/efficiency`

Run `/efficiency` for the last 7×24 hours versus the preceding 7×24 hours, or `/efficiency 14` (1–30 days). Periods use UTC entry timestamps and exclude the upper boundary. The report is a Pi UI notification, not a model turn or a saved session entry. No shell, network, or model is used.

The command streams JSONL files under the configured Pi agent directory’s `sessions/` (normally `~/.pi/agent/sessions/`). It reads all branches for work actually recorded, suppressing copies with the same entry type/role, timestamp, and ID (Pi preserves these on fork/clone). It does not merge unrelated retries or guess which ID-less rows are replays. Files are read one at a time; oversized (>8 MiB) or corrupt lines, symlinks, and unreadable files are skipped. There is no index, so scan time depends on history size, not the selected date range.

- **Principal:** saved assistant responses plus any usage recorded directly on saved compactions. Failure is `error`/`aborted` out of responses with a known terminal outcome. Other usage records, including cache warming and branch summaries, are outside this report.
- **Children:** finalized `subagent` detail rows, attributed by the parent result’s timestamp. Known bundled roles are shown by name; custom roles are grouped under `other`. Child usage is not added a second time from the enclosing tool’s usage. Failed/timed-out runs are counted separately from partial, blocked, or cancelled runs. Durations are means of the reported child wall times (including queue time when present in that total), not inferred principal latency. Each period breaks down the `worker` total by recorded `fast`, `standard`, and `unknown (untagged/unrecognized)` profiles, showing observed groups only. The profile rows compare duration, outcomes, and usage; they are subsets of the worker total, not additional runs. Historical runs without a tag are not assumed to be `standard`.
- **Tools and coverage:** text volume is UTF-8 bytes of stored top-level tool-result text, not tool arguments, image payloads, raw child transcripts, or estimated tokens. The per-tool line shows result count / text bytes for fixed buckets: `codemode`, `bash`, `read`, `codex-research`, `subagent`, and `other` (including missing or unrecognized names). A result with no stored text still counts as a result and adds no bytes. Child compactions and tool output are not independently observable from the saved rollups. Deleted, ephemeral, and unfinished work can be missing. Missing values are not estimated; `n/a` means no sample, and coverage fractions show how many records supplied a metric. Even recorded cost may be a producer’s placeholder zero or a partial total, not a bill. No raw text, paths, IDs, model names, or arbitrary labels are emitted.

Fixture checks (no provider or live session required):

```sh
node --experimental-strip-types --test pi/.pi/agent/extensions/efficiency/report.test.mjs
```
