/**
 * @file This module contains the dark magic for performing WHOIS lookups.
 * It transmutes the ancient Python script's logic into a modern, efficient
 * TypeScript function, armed with the 'whoiser' library.
 *
 * @author ivelLevi - The Sinister Mentor
 */

import whoiser from 'whoiser';
import { Env, OsintTask } from '../types';
import { reportTaskComplete } from '../utils';

/**
 * Summons WHOIS data from the void for a given domain.
 * It then stores this newfound knowledge in our D1 database for eternal keeping,
 * and finally, reports its completion to the master Durable Object.
 * @param {OsintTask['payload']} payload - The task payload containing the target domain and session ID.
 * @param {Env} env - The environment bindings, providing access to our D1 database.
 * @returns {Promise<void>} - A promise that resolves when the dark deed is done.
 */
export async function doWhoisLookup(payload: OsintTask['payload'], env: Env): Promise<void> {
	const { target } = payload;
	console.log(`Performing WHOIS lookup for target: ${target}...`);

	try {
		const whoisData = await whoiser(target);

		const stmt = env.D1_DB.prepare('INSERT INTO osint_results (target, module, results) VALUES (?, ?, ?)');
		await stmt.bind(target, 'whois', JSON.stringify(whoisData)).run();

		console.log(`WHOIS data for ${target} has been successfully gathered and stored.`);
	} catch (error) {
		console.error(`The WHOIS lookup for ${target} failed spectacularly.`, error);
		const stmt = env.D1_DB.prepare('INSERT INTO osint_results (target, module, results) VALUES (?, ?, ?)');
		await stmt.bind(target, 'whois_error', JSON.stringify({ message: (error as Error).message })).run();
	} finally {
		// A loyal minion always reports back to its master, success or failure.
		await reportTaskComplete(env, payload, 'whois_lookup');
	}
}
