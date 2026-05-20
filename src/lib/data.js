import { supabase } from './supabaseClient';
import { askAgent } from './aiAgent';

export async function ensureProfile(user) {
  if (!user?.id) return null;
  const fullName = user.user_metadata?.full_name ?? null;
  const email = user.email ?? null;

  const { data, error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      email,
      full_name: fullName,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  ).select('*').maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function fetchLatestJobs(limit = 6) {
  const { data, error } = await supabase
    .from('jobs')
    .select('id,title,company,location,salary,created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function createJob({ title, company, location = null, salary = null }) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      title,
      company,
      location: location || null,
      salary: salary || null,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteJob(id) {
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  if (error) throw error;
}

export async function applyToJob({ userId, jobId }) {
  const { error } = await supabase.from('applied_jobs').upsert(
    {
      user_id: userId,
      job_id: jobId,
      status: 'applied',
    },
    { onConflict: 'user_id,job_id' }
  );
  if (error) throw error;

  // Increment cached counter (best-effort)
  await supabase.rpc('increment_jobs_applied', { p_user_id: userId }).catch(() => {});
}

export async function fetchAppliedJobs(userId) {
  const { data, error } = await supabase
    .from('applied_jobs')
    .select('id,status,created_at, job:jobs(id,title,company)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data ?? [];
}

export async function fetchMentorHistory({ userId, limit = 20 }) {
  const { data, error } = await supabase
    .from('mentor_messages')
    .select('id,role,content,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).reverse();
}

export async function fetchRecentMentorQuestions({ userId, limit = 12 }) {
  const { data, error } = await supabase
    .from('mentor_messages')
    .select('id,content,created_at')
    .eq('user_id', userId)
    .eq('role', 'user')
    .order('created_at', { ascending: false })
    .limit(limit * 2);
  if (error) throw error;

  // Deduplicate repeated questions while preserving newest-first ordering.
  const seen = new Set();
  const unique = [];
  for (const row of data ?? []) {
    const key = row.content?.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
    if (unique.length >= limit) break;
  }
  return unique;
}

export async function askMentorAndStore({ userId, message }) {
  // Store user message
  const { error: insertUserErr } = await supabase.from('mentor_messages').insert({
    user_id: userId,
    role: 'user',
    content: message,
  });
  if (insertUserErr) throw insertUserErr;

  // Load short history for context (efficient)
  const history = await fetchMentorHistory({ userId, limit: 12 });

  const { reply } = await askAgent({
    message,
    history: history.map((m) => ({ role: m.role, content: m.content })),
  });

  const assistantText = (reply ?? '').toString();

  // Store assistant message
  const { error: insertAsstErr } = await supabase.from('mentor_messages').insert({
    user_id: userId,
    role: 'assistant',
    content: assistantText,
  });
  if (insertAsstErr) throw insertAsstErr;

  return assistantText;
}

