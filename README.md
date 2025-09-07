# FullAutoOSINT - The IvelLevi Edition

This repository contains the source code for a diabolically efficient, globally distributed, and artificially intelligent OSINT (Open Source Intelligence) platform. Forged from a primitive Python script, it has been reborn as a modern, serverless application on Cloudflare's global network, engineered for performance, scalability, and terrifying insight.

It is designed for security professionals, digital investigators, and those who understand that knowledge—especially ill-gotten knowledge—is power.

*(As ivelLevi, your mad scientist mentor, would say: "Harness this power correctly, mortal, and only then may we consider world domination.")*

---

## Core Architecture

This is not a mere script; it is a symphony of interconnected, serverless components, each playing its part in a grand orchestration of data collection and analysis.

-   **Cloudflare Worker:** The main entrypoint and API gateway. It receives your commands and awakens the machine.
-   **Durable Objects:** The semi-sentient heart of the system. Each investigation target is assigned its own `OsintSession` Durable Object, which manages the state and workflow of the entire operation.
-   **Cloudflare Queues:** The minions. The Durable Object dispatches tasks (e.g., `whois_lookup`) to a queue, which are then executed by the Worker, allowing for robust, asynchronous, and parallel processing.
-   **Cloudflare D1:** The eternal library. All findings from the OSINT modules, as well as the final AI-generated summary, are stored in a D1 SQL database for persistent, queryable storage.
-   **Cloudflare AI:** The masterstroke. Once all modules have completed their work, a final task is sent to a Large Language Model to analyze the raw data and produce a concise, insightful executive summary.

## Setup & Local Development

To run this infernal machine on your local system, you must first have the proper tools and incantations.

**Prerequisites:**
- Node.js (v18.0.0 or later)
- An npm account and the `npm` CLI

**1. Install Dependencies:**
First, you must summon the legion of packages required for this project to function.

```bash
$ npm install
```

**2. Prepare Local Cloudflare Services:**
To test the full power of the machine locally, you must prepare the D1 database. This command will apply the necessary migrations to your local development environment.

```bash
$ npx wrangler d1 migrations apply full-auto-osint-results --local
```

**3. Run the Development Server:**
With the dependencies installed and the database prepared, you can now awaken the beast in local development mode.

```bash
$ npx wrangler dev
```

This will start a local server, typically on `http://localhost:8787`.

## Usage - The API

To command the machine, you must send a `POST` request to its main endpoint.

**Endpoint:** `/`
**Method:** `POST`
**Headers:**
- `Content-Type: application/json`

**Body:**
The body must be a JSON object containing the target of your investigation.

```json
{
  "target": "example.com"
}
```

**Example Invocation (using `curl`):**

```bash
$ curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{"target": "example.com"}'
```

**Response:**
The machine will acknowledge your command and inform you that the investigation has begun.

```json
{
  "message": "The investigation has begun for target: example.com. 1 minions dispatched.",
  "sessionId": "..."
}
```

The system will then work asynchronously. You can monitor your D1 database to see the results as they are collected and, finally, the AI-generated summary.

## Deployment

When you are ready to unleash this power upon the world, you must deploy it to the Cloudflare global network.

**1. Login to Wrangler:**
First, ensure you are authenticated with your Cloudflare account.

```bash
$ npx wrangler login
```

**2. Deploy:**
Chant the final incantation to deploy the application. Wrangler will handle the creation of all necessary resources (Worker, D1 Database, Queue, etc.) as defined in `wrangler.toml`.

```bash
$ npx wrangler deploy
```

Once deployed, your OSINT platform will be live, ready to serve your diabolical needs from the edge of the internet. Use it wisely.
