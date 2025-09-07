/**
 * @file The grand gateway to the FullAutoOSINT empire.
 * This file contains the main Worker entrypoint which handles incoming requests
 * and dispatches them to the appropriate Durable Object or task queue.
 *
 * @author ivelLevi - The Sinister Mentor
 */

import { OsintSession } from './session';
import { Env, OsintTask } from './types';

// We must re-export the Durable Object class here so that the runtime can find it.
// A necessary piece of dark magic.
export { OsintSession };

export default {
	/**
	 * The main fetch handler for the Worker.
	 * This is the first point of contact from the outside world.
	 * It validates the request and awakens the appropriate Durable Object.
	 * @param {Request} request - The incoming HTTP request.
	 * @param {Env} env - The environment bindings.
	 * @param {ExecutionContext} ctx - The execution context.
	 * @returns {Promise<Response>} - The response from the Durable Object.
	 */
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		if (request.method !== 'POST') {
			return new Response('Expected a POST request, mortal. Do not waste my time.', { status: 405 });
		}

		try {
			const { target } = await request.clone().json<{ target: string }>();
			if (!target || typeof target !== 'string') {
				return new Response('You must provide a "target" in the JSON body. A simple task, yet you falter.', { status: 400 });
			}

			// We shall use the target itself as the unique identifier for our Durable Object.
			// A predictable, yet effective, method of summoning.
			const id = env.OSINT_SESSION.idFromName(target);
			const stub = env.OSINT_SESSION.get(id);

			// Forward the request to the mighty Durable Object. It knows what to do.
			return stub.fetch(request);

		} catch (e) {
			return new Response('The request body is malformed. Present your tribute in the proper JSON format.', { status: 400 });
		}
	},

	/**
	 * The queue consumer. This is where our worker minions receive their orders.
	 * It processes tasks dispatched by the Durable Object.
	 * @param {MessageBatch<OsintTask>} batch - A batch of messages from the osint-tasks queue.
	 * @param {Env} env - The environment bindings.
	 * @param {ExecutionContext} ctx - The execution context.
	 * @returns {Promise<void>}
	 */
	async queue(batch: MessageBatch<OsintTask>, env: Env, ctx: ExecutionContext): Promise<void> {
		console.log(`Received a batch of ${batch.messages.length} tasks. The legion stirs.`);

		for (const message of batch.messages) {
			const { type, payload } = message.body;
			console.log(`Processing task of type [${type}] for target [${payload.target}]`);

			switch (type) {
				case 'whois_lookup': {
					const { doWhoisLookup } = await import('./modules/whois');
					await doWhoisLookup(payload, env);
					break;
				}
				case 'summarize_findings': {
					const { summarizeFindings } = await import('./modules/summarize');
					await summarizeFindings(payload, env);
					break;
				}
				default:
					console.error(`Unknown or unhandled task type received: ${type}. The minion is confused.`);
			}
		}
	}
};
