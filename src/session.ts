/**
 * @file This file contains the essence of the OsintSession Durable Object.
 * This is where the state of an investigation is managed, and where the
 * orchestration of tasks truly begins.
 *
 * @author ivelLevi - The Sinister Mentor
 */

import { Env, OsintTask } from './types';

/**
 * Represents a single, focused OSINT investigation session.
 * Each instance of this class is a semi-sentient entity, a ghost in the machine
 * dedicated to uncovering the secrets of a single target. It is summoned into
 * existence by the main worker and manages its own state and lifecycle.
 */
export class OsintSession {
	state: DurableObjectState;
	env: Env;

	/**
	 * Summons the OsintSession into existence.
	 * @param {DurableObjectState} state - The state provided by the runtime, containing storage.
	 * @param {Env} env - The environment bindings, our connection to the outside world.
	 */
	constructor(state: DurableObjectState, env: Env) {
		this.state = state;
		this.env = env;
	}

	/**
	 * The main entry point for interacting with the Durable Object via HTTP.
	 * This handler is a multi-talented beast. It can:
	 * 1. Start a new investigation.
	 * 2. Receive notifications from queue minions when a task is complete.
	 * @param {Request} request - The incoming request from the main worker or a minion.
	 * @returns {Promise<Response>} - A response indicating the outcome of the request.
	 */
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);

		// Route based on the path. A more sophisticated router could be used,
		// but for our diabolical purposes, this is sufficient.
		if (url.pathname.endsWith('/task-complete')) {
			return this.handleTaskCompletion(request);
		} else {
			return this.startInvestigation(request);
		}
	}

	/**
	 * Starts the investigation, dispatching the initial set of tasks.
	 * @param {Request} request - The initial request to start the scan.
	 */
	async startInvestigation(request: Request): Promise<Response> {
		const { target } = (await request.json()) as { target: string };

		// Store the initial target and status.
		await this.state.storage.put('target', target);
		await this.state.storage.put('status', 'processing');

		// Define the initial tasks to be run.
		const initialTaskTypes: OsintTask['type'][] = ['whois_lookup' /*, 'dns_lookup' */];
		const tasks: OsintTask[] = initialTaskTypes.map(type => ({
			type,
			payload: { target, sessionId: this.state.id.toString() },
		}));

		// Store the list of pending tasks so we know when we're done.
		await this.state.storage.put('pending_tasks', initialTaskTypes);

		// Dispatch the tasks to our minions.
		await this.env.OSINT_TASKS.sendBatch(tasks);

		const message = `The investigation has begun for target: ${target}. ${initialTaskTypes.length} minions dispatched.`;
		return new Response(JSON.stringify({ message, sessionId: this.state.id.toString() }), {
			headers: { 'Content-Type': 'application/json' },
		});
	}

	/**
	 * Handles a notification from a queue minion that a task has been completed.
	 * @param {Request} request - The request from the minion.
	 */
	async handleTaskCompletion(request: Request): Promise<Response> {
		const { taskType, target } = (await request.json()) as { taskType: OsintTask['type']; target: string };

		let pendingTasks = (await this.state.storage.get<string[]>('pending_tasks')) || [];

		// Remove the completed task from our pending list.
		pendingTasks = pendingTasks.filter(t => t !== taskType);
		await this.state.storage.put('pending_tasks', pendingTasks);

		console.log(`Task [${taskType}] for target [${target}] completed. ${pendingTasks.length} tasks remain.`);

		// If all tasks are complete, unleash the final horror: the AI summary.
		if (pendingTasks.length === 0) {
			console.log(`All tasks for [${target}] complete. Unleashing the AI.`);
			await this.state.storage.put('status', 'summarizing');
			const summaryTask: OsintTask = { type: 'summarize_findings', payload: { target } };
			await this.env.OSINT_TASKS.send(summaryTask);
		}

		return new Response(JSON.stringify({ success: true, message: `Acknowledged completion of ${taskType}` }));
	}
}
