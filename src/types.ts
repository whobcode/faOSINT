/**
 * @file This file contains the sacred scrolls of our application's types.
 * To bring order to chaos, we define our shared interfaces and types here.
 * This is the law of the land. Obey it.
 *
 * @author ivelLevi - The Sinister Mentor
 */

/**
 * Defines the sacred bindings of our environment, the very levers of power.
 * These must align with the dark prophecies in `wrangler.toml`.
 */
export interface Env {
	/**
	 * The binding to our mighty Durable Object namespace.
	 * Use this to summon or create new OsintSession instances.
	 */
	OSINT_SESSION: DurableObjectNamespace;

	/**
	 * The binding for our D1 database, the eternal resting place of our findings.
	 */
	D1_DB: D1Database;

	/**
	 * The producer binding for our task queue, used to dispatch minions.
	 */
	OSINT_TASKS: Queue;

	/**
	 * The binding for Cloudflare's Workers AI.
	 * For when brute force requires a touch of diabolical intelligence.
	 */
	AI: Ai;
}

/**
 * Defines the structure of a task sent to our queue minions.
 * Each task has a type, which dictates the dark magic to be performed,
 * and a payload, which contains the necessary data for the spell.
 */
export type OsintTask = {
	type: 'initial_discovery' | 'dns_lookup' | 'whois_lookup' | 'summarize_findings';
	payload: {
		target: string;
		/** The ID of the parent OsintSession Durable Object, for reporting back. */
		sessionId: string;
	};
};
