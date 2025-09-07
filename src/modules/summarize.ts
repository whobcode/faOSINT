/**
 * @file This module contains the diabolical intelligence of our application.
 * It uses Cloudflare's AI to summarize the scattered findings of other modules
 * into a single, coherent, and terrifyingly insightful report.
 *
 * @author ivelLevi - The Sinister Mentor
 */

import { Env, OsintTask } from '../types';

/**
 * Gathers all OSINT data for a target, feeds it to a Large Language Model,
 * and stores the resulting summary back into the D1 database.
 * This is the masterstroke of our operation.
 * @param {OsintTask['payload']} payload - The task payload containing the target.
 * @param {Env} env - The environment bindings, providing access to D1 and AI.
 * @returns {Promise<void>}
 */
export async function summarizeFindings(payload: OsintTask['payload'], env: Env): Promise<void> {
	const { target } = payload;
	console.log(`Summoning AI to analyze findings for target: ${target}...`);

	try {
		// Step 1: Gather all previous findings from D1.
		const ps = env.D1_DB.prepare('SELECT module, results FROM osint_results WHERE target = ? AND module NOT LIKE ?');
		const { results } = await ps.bind(target, '%error%').all();

		if (!results || results.length === 0) {
			console.log(`No findings for ${target} to summarize. The AI will rest.`);
			return;
		}

		// Step 2: Format the findings into a prompt for the AI.
		const findingsText = results.map(r => `## Module: ${r.module}\n\n${r.results}`).join('\n\n---\n\n');
		const prompt = `You are ivelLevi, an evil genius and master intelligence analyst. You are reviewing OSINT (Open Source Intelligence) data collected on the target: "${target}". Your task is to provide a concise, insightful, and slightly menacing executive summary of the key findings. Synthesize the information from the different modules into a coherent report. Focus on actionable intelligence. Here is the raw data:\n\n${findingsText}`;

		// Step 3: Command the AI to perform the summarization.
		const response = await env.AI.run('@cf/meta/llama-2-7b-chat-fp16', {
			prompt: prompt,
			max_tokens: 1024,
		});

        const summary = typeof response.response === 'string' ? response.response : JSON.stringify(response);

		// Step 4: Store the AI's brilliant summary in D1.
		const stmt = env.D1_DB.prepare('INSERT INTO osint_results (target, module, results) VALUES (?, ?, ?)');
		await stmt.bind(target, 'ai_summary', summary).run();

		console.log(`AI summary for ${target} has been successfully generated and stored.`);

	} catch (error) {
		console.error(`The AI's attempt to summarize ${target} has resulted in a spectacular failure.`, error);
		const stmt = env.D1_DB.prepare('INSERT INTO osint_results (target, module, results) VALUES (?, ?, ?)');
		await stmt.bind(target, 'ai_summary_error', JSON.stringify({ message: (error as Error).message })).run();
	}
}
