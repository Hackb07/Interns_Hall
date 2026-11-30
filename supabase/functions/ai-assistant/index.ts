import { AI_DISCLAIMER, corsHeaders, json, preflight } from '../_shared/http.ts';
import { requireUser } from '../_shared/supabase.ts';
import { buildAnswer, type PortalData } from '../_shared/ai.ts';

Deno.serve(async (req) => {
  const options = preflight(req);
  if (options) return options;
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const { client, user } = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    const question = String(body.question ?? '').trim();
    if (!question) return json({ error: 'A question is required.' }, 400);

    const tables = [
      'resources',
      'faqs',
      'policies',
      'tasks',
      'events',
      'projects',
      'reports',
      'onboarding_checklists',
      'announcements',
    ] as const;

    const results = await Promise.all([
      ...tables.map((table) => client.from(table).select('*')),
      client.from('portal_users').select('*'),
    ]);

    const failed = results.find((result) => result.error);
    if (failed?.error) throw failed.error;

    const data = Object.fromEntries(
      tables.map((table, index) => [table, results[index].data ?? []]),
    ) as unknown as PortalData;
    data.users = results[tables.length].data ?? [];

    const answer = buildAnswer(question, data, user.id);
    const sources = answer.sources ?? [];

    const { data: output, error: outputError } = await client
      .from('ai_outputs')
      .insert({
        prompt_id: null,
        feature: answer.feature,
        user_id: user.id,
        output: answer.answer,
        sources,
        reviewed_by: null,
        decision: 'pending',
      })
      .select('id')
      .single();

    if (outputError) {
      // The answer is still useful even if the review row could not be written.
      console.error('ai_outputs insert failed', outputError.message);
    }

    return json({
      output_id: output?.id ?? null,
      answer: answer.answer,
      sources,
      feature: answer.feature,
      disclaimer: AI_DISCLAIMER,
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Assistant failed.' }, 401);
  }
});
