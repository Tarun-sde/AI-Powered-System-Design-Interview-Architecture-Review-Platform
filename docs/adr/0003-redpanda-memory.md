ADR-003: Redpanda with explicit memory caps instead of Kafka

Context

Phase 5 needs an async pipeline for AI critique jobs. Phase 1's job was only to
prove the broker can coexist with Postgres and two Node processes on a small
host — the roadmap's fallback is synchronous AI calls with an ADR explaining
why, so this spike had to produce numbers, not opinions.

Decision

Redpanda `v24.2.18`, single node, started with explicit Seastar limits:
`--smp=1 --memory=350M --reserve-memory=0M --overprovisioned --check=false`.

`--memory` is mandatory here. Left alone, Seastar claims a large share of host
RAM up front and the container becomes the reason nothing else fits.
`--overprovisioned` drops the busy-poll reactor that otherwise burns a core
while idle. `--reserve-memory=0M` stops it setting aside a second slice on top
of the cap.

Nothing produces or consumes yet. Compose runs it so Phase 5 does not begin with
an infrastructure change, and the healthcheck (`rpk cluster health`) means a
broken broker fails visibly instead of at first use.

Alternatives considered

- Apache Kafka + ZooKeeper/KRaft — two JVMs, or one JVM with a heap that dwarfs
  this whole stack. Same client protocol, several times the footprint.
- Postgres as a queue (`SKIP LOCKED`) — genuinely enough for Phase 5's volume
  and one less service. Rejected because the async pipeline is part of what the
  project demonstrates; a table pretending to be a topic teaches nothing.
- Redis streams — lighter, but no durable log semantics to show.

Consequences

+ Measured idle: **redpanda 92.7MiB against the 350MB cap**, postgres 34.9MiB.
  Seastar reserves its arena lazily, so idle RSS sits far below the ceiling.
  Measured with only postgres+redpanda running so app containers didn't skew it.
+ `rpk cluster health`: Healthy true, controller 0, no nodes down, 0 leaderless,
  0 under-replicated. Round-trip verified — created `spike-check`, produced
  `{"hello":"systemdojo"}` (partition 0, offset 0), consumed it back intact,
  deleted the topic.
+ Kafka wire protocol, so the Phase 5 client is standard and swappable.
- Single node, `--check=false`: no replication, and Seastar's environment
  warnings are suppressed. Dev-only settings, not a deployment template.
- Idle numbers, not load numbers. Real throughput may need the cap raised —
  `--memory` is the knob, and 350M is a floor to tune from, not a target.
- Costs ~92MiB and a container for something Phase 1 does not use.
