# Shared Contracts

This directory contains shared API schemas and data contracts between Server A and Server B.

## Structure

- `api/` - OpenAPI specifications and endpoint documentation
- `schemas/` - JSON schema definitions for data models
- `events/` - Event schema definitions for event-driven communication

## Communication Rules

1. Server A MUST NOT connect directly to Server B database
2. All communication MUST go through REST API
3. API Key authentication required for all cross-server requests