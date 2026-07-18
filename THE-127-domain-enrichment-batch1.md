# WhiteboxVPN Availability Monitoring Platform

Whitebox is a real-time VPN availability monitoring platform that establishes actual VPN tunnels and probes HTTP targets through them. It supports 6 protocols, exposes Prometheus metrics, runs scheduled health checks, and alerts on failures — all from a single binary with zero external dependencies beyond the VPN endpoints themselves.

One HTTP request becomes a full tunnel establishment → HTTP probe → metrics response in under 5 seconds.

## The Problem

Organizations running multi-node VPN infrastructure — whether for privacy, censorship circumvention, or corporate access — have no unified way to monitor tunnel health. VPN endpoints go down silently. Protocols get blocked by DPI without warning. Operators discover outages only when users complain, hours after the fact.

There is no Prometheus exporter that can actually establish a VPN tunnel and probe through it to verify end-to-end connectivity.

## The Solution

Whitebox is a real-time VPN availability monitoring platform that establishes actual VPN tunnels and probes HTTP targets through them. It supports 6 protocols, exposes Prometheus metrics, runs scheduled health checks, and alerts on failures — all from a single binary with zero external dependencies beyond the VPN endpoints themselves.

One HTTP request becomes a full tunnel establishment → HTTP probe → metrics response in under 5 seconds.

## Core Features

| Feature | Description |
| --- | --- |
| Multi-protocol probing | Establishes real tunnels via VMESS, VLESS, Trojan, WireGuard, AmneziaWG, and Shadowsocks. Not a ping — a full protocol handshake and HTTP request through the tunnel |
| Prometheus metrics | Exposes tun_probe_success, duration by phase (connect, TLS, processing, transfer), status codes, SSL detection, redirect count, and body length |
| Instance pooling | Caches warm xray-core instances per endpoint. First probe: ~2-3s. Subsequent probes to the same endpoint: ~200-500ms |
| Circuit breaker | Tracks consecutive failures per endpoint. After N failures, short-circuits probes instantly — no wasted resources on dead tunnels. Auto-recovers after cooldown |
| Built-in scheduler | Continuously probes configured targets on intervals, independent of Prometheus scrapes. Results exposed on /status |
| Batch probing | POST /probe/batch — probe up to 50 endpoints concurrently in a single request. Returns aggregated JSON results |
| Alerting webhooks | Fires HTTP notifications on state transitions (healthy→failed, failed→recovered). Supports custom headers for Slack, Telegram, or any webhook receiver |
| Response validation | Validate responses with regex on body/headers, CEL expressions on JSON, status code matching, and SSL checks. Configurable fail conditions with inversion |
| Concurrent limiting | Semaphore-based rate limiting prevents resource exhaustion under heavy scrape load. Returns HTTP 503 when at capacity |
| Hot-reload config | Send SIGHUP to reload whitebox.yml without restart. Atomic config swap — zero downtime |
| YAML scopes | Define named probe profiles (timeout, method, headers, body, validation rules). Select per-probe via ?scope= query param |
| Environment interpolation | Use ${VAR:-default} syntax in config for secrets and dynamic values |
| JSON subscriptions | Pass a JSON subscription URL as ctx — whitebox fetches and parses it automatically |
| OpenAPI spec | Full API documentation served at GET /docs |
| Kubernetes-ready health endpoints | /healthz (liveness), /readyz (readiness), /status (runtime info) |
| Structured errors | All error responses are JSON with machine-readable error codes |
| Offline/standalone mode | Works without Prometheus — use the scheduler + webhooks + /status for full monitoring |

## Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                       Whitebox Platform                          │
├──────────────────────┬──────────────────────────────────────────┤
│   HTTP API (Gin)     │           Internal Services              │
│                      │                                           │
│  GET  /probe         │  Xray Instance Pool                      │
│    ?ctx=<vpn_uri>    │    Per-endpoint caching with TTL eviction│
│    ?target=<url>     │    LRU eviction at capacity              │
│    ?scope=<name>     │                                           │
│                      │  Circuit Breaker                          │
│  POST /probe/batch   │    Per-endpoint failure tracking          │
│    [{ctx, target}]   │    Closed → Open → Half-Open states      │
│                      │    Configurable threshold + cooldown      │
│  GET  /healthz       │                                           │
│  GET  /readyz        │  Probe Scheduler                          │
│  GET  /status        │    Background goroutines per target       │
│  GET  /docs          │    Configurable intervals                 │
│                      │    State transition detection             │
│  Middleware:         │                                           │
│    Concurrency limit │  Webhook Notifier                         │
│    No-cache headers  │    Async HTTP POST on failure/recovery    │
│    CORS              │    Custom headers + event filtering       │
│    Error recovery    │                                           │
│                      │  Config (atomic hot-reload)               │
│                      │    YAML with env interpolation            │
│                      │    Named scopes + validation rules        │
├──────────────────────┴──────────────────────────────────────────┤
│                     VPN Tunnel Engine                            │
│  amnezia-xray-core (fork with AmneziaWG support)                │
│                                                                  │
│  Protocols:        Transports:        Security:                  │
│    VMESS             TCP/Raw            TLS                      │
│    VLESS             WebSocket          Reality                  │
│    Trojan            gRPC               None                     │
│    Shadowsocks       HTTP Upgrade                                │
│    WireGuard         KCP                                         │
│    AmneziaWG         XHTTP                                      │
└──────────────────────────────────────────────────────────────────┘
```

## Tech Stack

- Go 1.25
- Gin HTTP framework
- amnezia-xray-core (VPN tunnel engine — xray fork with AmneziaWG)
- Prometheus client_golang (metrics exposition)
- google/cel-go (CEL expression evaluation for response validation)

## Configuration

Whitebox is configured via whitebox.yml. Full example:

```yaml
# Concurrency
max_concurrent_probes: 10

# Circuit breaker
circuit_breaker:
  threshold: 5
  cooldown: 60s

# Instance pool
pool:
  enabled: true
  max_size: 20
  ttl: 5m

# Background scheduler
scheduler:
  enabled: true
  targets:
    - label: "vless-prod"
      ctx: "vless://uuid@1.2.3.4:443?..."
      target: "https://google.com"
      interval: 30s
      scope: default

# Alerting
webhooks:
  - enabled: true
    url: "https://hooks.slack.com/services/T00/B00/xxx"
    headers:
      Authorization: "Bearer ${WEBHOOK_TOKEN}"
    events:
      - failure
      - recovery

# Probe profiles
scopes:
  default:
    timeout: 5s
    http:
      max_redirects: 5
      method: GET
      headers:
        User-Agent: "whitebox/1.0.0"

  check_alive:
    timeout: 5s
    http:
      method: POST
      headers:
        Authorization: "Bearer ${BEARER_AUTH:-token}"
        Content-Type: "application/json"
      body: '{"ping": true}'
      fail_if:
        - mod: status_code_matches
          val: "200"
          inv: true
        - mod: body_matches_regexp
          val: "alive|healthy"
          inv: true
```

Environment variables are interpolated with ${VAR:-default} syntax. Reload config without restart by sending SIGHUP.

## Getting Started

### Prerequisites

- Docker (or Go ≥ 1.25)

### Via Docker Compose

```bash
git clone -b main https://github.com/quyxishi/whitebox
cd ./whitebox
sudo docker compose up --build -d
```

### Via Dockerfile

```bash
sudo docker build --tag whitebox .
sudo docker run --rm -d -p 9116:9116 whitebox
```

### Via Go

```bash
make build
make run
```

### Verify it works

```bash
curl "http://localhost:9116/probe?ctx=<urlencoded_vpn_uri>&target=https://google.com"
```

You will see Prometheus-style metrics:

```text
tun_probe_success 1
tun_probe_duration_seconds 1.554
tun_probe_http_status_code 200
tun_probe_http_duration_seconds{phase="connect"} 0.199
tun_probe_http_duration_seconds{phase="tls"} 1.222
tun_probe_http_duration_seconds{phase="processing"} 0.326
tun_probe_http_duration_seconds{phase="transfer"} 0.006
```

## API Reference

### REST Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /probe | Probe a VPN tunnel, returns Prometheus metrics |
| POST | /probe/batch | Batch probe multiple tunnels, returns JSON |
| GET | /healthz | Liveness check (always 200) |
| GET | /readyz | Readiness check (503 if at capacity) |
| GET | /status | Runtime info + scheduled probe results + pool size |
| GET | /docs | OpenAPI 3.0 specification (YAML) |

### Probe Parameters

| Parameter | Required | Description |
| --- | --- | --- |
| ctx | Yes | URL-encoded VPN connection URI |
| target | Yes | HTTP target URL to probe through the tunnel |
| scope | No | Configuration scope name (default: "default") |

### Batch Probe Request

```bash
curl -X POST http://localhost:9116/probe/batch \
  -H "Content-Type: application/json" \
  -d '{
    "targets": [
      {"ctx": "vless://...", "target": "https://google.com", "label": "vless-prod"},
      {"ctx": "wireguard://...", "target": "https://cloudflare.com", "label": "wg-backup"}
    ]
  }'
```

### Batch Probe Response

```json
{
  "total": 2,
  "succeeded": 2,
  "failed": 0,
  "duration_sec": 3.12,
  "results": [
    {"label": "vless-prod", "target": "https://google.com", "success": true, "status_code": 200, "duration_sec": 2.1},
    {"label": "wg-backup", "target": "https://cloudflare.com", "success": true, "status_code": 200, "duration_sec": 1.8}
  ]
}
```

### Status Response

```json
{
  "version": "1.0.0",
  "uptime": "2h15m30s",
  "uptime_sec": 8130.0,
  "active_probes": 3,
  "max_probes": 10,
  "pool_size": 5,
  "scheduled_probes": [
    {"label": "vless-prod", "target": "https://google.com", "success": true, "status_code": 200, "duration_sec": 1.9, "last_probed": "2025-01-15T10:30:00Z"}
  ]
}
```

## Error Response Format

All errors return structured JSON:

```json
{
  "code": "CONFIG_PARSE_ERROR",
  "message": "Unable to parse uri-based config for xray-core",
  "detail": "unexpected schema: invalid://"
}
```

### Error Codes

- BAD_REQUEST
- NOT_FOUND
- INTERNAL_ERROR
- SERVICE_UNAVAILABLE
- CONFIG_PARSE_ERROR
- XRAY_INIT_ERROR
- PROBE_EXEC_ERROR
- CIRCUIT_OPEN

## Prometheus Configuration

Whitebox follows the multi-target exporter pattern.

```yaml
scrape_configs:
  - job_name: 'whitebox'
    metrics_path: /probe
    file_sd_configs:
      - files: [ '/etc/prometheus/whitebox-sd-config.yml' ]
    relabel_configs:
      - source_labels: [__address__]
        target_label: __param_target
      - source_labels: [ctx]
        target_label: __param_ctx
      - source_labels: [client]
        target_label: client
      - source_labels: [protocol]
        target_label: protocol
      - source_labels: [__param_target]
        target_label: target
      - target_label: __address__
        replacement: 127.0.0.1:9116
```

## Metrics Exposed

Whitebox exports the following metrics:

- tun_probe_success (gauge)
- tun_probe_duration_seconds (gauge)
- tun_probe_http_duration_seconds{phase} (gauge)
- tun_probe_http_status_code (gauge)
- tun_probe_http_ssl (gauge)
- tun_probe_http_redirects (gauge)
- tun_probe_http_content_length_bytes (gauge)
- tun_probe_http_uncompressed_body_length_bytes (gauge)
- tun_probe_circuit_open (gauge)
- tun_probe_failed_due_to_* (gauge)

## Offline / Standalone Operation Mode

Whitebox also works standalone without Prometheus — use the built-in scheduler + webhooks + /status endpoint.

## Project Structure

```text
cmd/
  api/              — Entrypoint, CLI, graceful shutdown, hot-reload
internal/
  api/
    v1/
      docs/         — OpenAPI spec + handler
      health/       — /healthz, /readyz, /status
      probe/        — /probe, /probe/batch, HTTP tracing, validation
    routes.go       — Route registration, CORS, middleware
    server.go       — HTTP server initialization
  circuit/          — Per-endpoint circuit breaker (closed/open/half-open)
  config/           — YAML config model, atomic wrapper, env interpolation
  limiter/          — Semaphore-based concurrency limiter
  pool/             — Xray instance cache with TTL eviction
  scheduler/        — Background probe scheduler with state tracking
  serial/           — VPN URI → xray-core JSON config parser
    xray/
      outbound/
        protocol/   — VMESS, VLESS, Trojan, SS, WG, AWG parsers
        stream/     — TLS, Reality, WS, gRPC, KCP, XHTTP, HTTP-Upgrade
        extra/      — Connection metadata helpers
  webhook/          — Async HTTP notification dispatcher
```

## Roadmap

- VLESS XHTTP transport protocol support
- CI/CD for basic build/test workflow
- JSON Subscriptions VPN-url support
- HTTP Roundtrip tracing with duration metrics
- AmneziaWG protocol support
- YAML configuration with auto-reload by SIGHUP
- Response status/body validation
- Custom HTTP-headers support
- Environment variables interpolation
- Concurrent probe limiting
- Circuit breaker per endpoint
- Xray instance pooling
- Built-in probe scheduler
- Alerting webhooks
- Batch probing endpoint
- OpenAPI specification
- Structured JSON error responses
- Health/readiness/status endpoints
- Authorization/OAuth 2.0 support
- Hysteria2 + XHTTP extra settings support
- Configuration for TLS protocol of HTTP probe
- More advanced metrics (histograms, percentiles)

## Development

```bash
# Build
make build

# Run
make run

# Live-reload
make watch
```

## License

MIT License, see LICENSE.
