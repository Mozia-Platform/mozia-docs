# Hosted Architecture

This page defines the recommended topology for running Mozia as a managed platform.

## Chosen topology

```text
Internet
  -> Cloudflare CDN / WAF
  -> Load Balancer
  -> API Instances (Laravel)
  -> Redis
  -> PostgreSQL
  -> Object Storage (S3 / R2)

Separate services:
  -> Queue Workers
  -> Scheduler
  -> Reverb websocket server
```

## Default hosted architecture

Mozia hosted deployments should standardize on this layout:

- **Cloudflare CDN / WAF** in front of the platform
- **Load balancer** in front of stateless Laravel API instances
- **Redis** for cache, queues, rate limiting, realtime subscription state, and usage counters
- **PostgreSQL** as the primary system of record
- **S3-compatible object storage** such as Cloudflare R2 or AWS S3 for files
- **Separate worker processes** for queues and scheduled jobs
- **Separate Reverb service** for websocket delivery

## Why this is the chosen path

- It matches Mozia's current Laravel + Redis + PostgreSQL architecture.
- It keeps the OSS core honest: subscription state and broadcast hooks live in core, but websocket transport is operated separately.
- It lets web traffic, websocket traffic, and async work scale independently.
- It aligns with the current queue-driven realtime model and S3-compatible file storage setup.

## Service responsibilities

### Cloudflare CDN / WAF

- TLS termination at the edge
- request filtering and abuse protection
- caching for docs, website, and static assets

### Load Balancer

- distributes HTTP traffic across API instances
- supports horizontal scaling
- should preserve forwarding headers for auth, rate limiting, and logging

### API Instances

- serve REST APIs, dashboard pages, and admin workflows
- remain stateless
- should not own long-running queue or websocket duties

### Redis

- cache
- queue backend
- rate limiting
- realtime subscription state
- near-real-time usage counters

### PostgreSQL

- stores apps, collections, records, users, billing state, and aggregated usage

### Object Storage

- stores uploaded files and durable blob data
- use S3-compatible storage such as R2 or S3

### Queue Workers

- process normal async jobs
- can be split into default and realtime worker pools as load grows

### Scheduler

- runs scheduled commands such as usage aggregation and alerts
- should be a separate process or service

### Reverb websocket server

- default hosted websocket strategy for Mozia
- runs separately from the API
- handles websocket delivery for broadcast events

## Websocket strategy decision

Mozia hosted deployments should standardize on **Laravel Reverb** as the default websocket transport.

Why Reverb:

- closest fit with the Laravel stack already in use
- simplest private-channel and broadcast integration path
- least documentation drift from the current SDK and realtime model

Other transports such as Soketi can be considered later, but the hosted platform should pick one default path first.

## Scaling guidance

- scale API instances based on request latency and CPU
- scale queue workers based on queue depth and job latency
- scale Reverb based on concurrent websocket connections
- monitor Redis memory separately from PostgreSQL load

## Hosted process model

The hosted platform should operate these runtime processes separately:

- **Web**: Nginx + PHP-FPM or equivalent Laravel web runtime
- **Queue worker (default)**: handles normal async jobs
- **Queue worker (realtime)**: handles realtime broadcast jobs on the realtime queue
- **Scheduler**: runs Laravel scheduled commands
- **Websocket server**: Reverb as a separate service

On platforms such as Railway or Fly, run these as separate services instead of trying to collapse them into one process.

## Important boundary

The OSS core does **not** promise a bundled websocket server.

Hosted Mozia should run Reverb as a separate service. Self-hosted users can do the same if they want LiveQuery delivery over WebSockets.

For operational requirements such as metrics, alerting, and backups, see [Monitoring and Backups](/deployment/monitoring-and-backups).
