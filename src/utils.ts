/**
 * @file This file contains various utility functions, the common spells
 * and incantations used throughout the kingdom.
 *
 * @author ivelLevi - The Sinister Mentor
 */

import { Env, OsintTask } from './types';

/**
 * Reports to the master Durable Object that a task has been completed.
 * This is a critical part of our command-and-control structure.
 * @param {Env} env - The environment bindings.
 * @param {OsintTask['payload']} payload - The payload of the completed task.
 * @param {OsintTask['type']} taskType - The type of the task that was completed.
 */
export async function reportTaskComplete(env: Env, payload: OsintTask['payload'], taskType: OsintTask['type']): Promise<void> {
	const { sessionId, target } = payload;
	try {
		const id = env.OSINT_SESSION.idFromString(sessionId);
		const stub = env.OSINT_SESSION.get(id);

		// Send a request to the '/task-complete' endpoint of the DO.
		const response = await stub.fetch('https://session.com/task-complete', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ taskType, target }),
		});

		if (!response.ok) {
			console.error(`Failed to report task completion for ${taskType} on target ${target}. The master is displeased.`);
		} else {
			console.log(`Successfully reported completion for ${taskType} on target ${target}.`);
		}
	} catch (error) {
		console.error(`A spectacular error occurred while trying to report task completion for ${taskType} on target ${target}.`, error);
	}
}
