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

export async function fetchMentorHistory({ userId, threadId, limit = 20 }) {
  const query = supabase
    .from('mentor_messages')
    .select('id,thread_id,role,content,created_at')
    .eq('user_id', userId);

  if (threadId) {
    query.eq('thread_id', threadId);
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).reverse();
}

export async function createMentorThread({ userId, title }) {
  const cleanTitle = (title || 'New chat').trim().slice(0, 120);
  const { data, error } = await supabase
    .from('mentor_threads')
    .insert({
      user_id: userId,
      title: cleanTitle,
      updated_at: new Date().toISOString(),
    })
    .select('id,user_id,title,created_at,updated_at')
    .single();
  if (error) throw error;
  return data;
}

export async function fetchMentorThreads({ userId, limit = 20 }) {
  const { data, error } = await supabase
    .from('mentor_threads')
    .select('id,title,created_at,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchRecentMentorQuestions({ userId, threadId, limit = 12 }) {
  const query = supabase
    .from('mentor_messages')
    .select('id,thread_id,content,created_at')
    .eq('user_id', userId)
    .eq('role', 'user');

  if (threadId) query.eq('thread_id', threadId);

  const { data, error } = await query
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

export async function askMentorAndStore({ userId, message, threadId }) {
  let activeThreadId = threadId ?? null;
  if (!activeThreadId) {
    const thread = await createMentorThread({ userId, title: message });
    activeThreadId = thread.id;
  }

  const nowIso = new Date().toISOString();
  await supabase
    .from('mentor_threads')
    .update({ updated_at: nowIso, title: message.trim().slice(0, 120) })
    .eq('id', activeThreadId)
    .eq('user_id', userId);

  // Store user message
  const { error: insertUserErr } = await supabase.from('mentor_messages').insert({
    user_id: userId,
    thread_id: activeThreadId,
    role: 'user',
    content: message,
  });
  if (insertUserErr) throw insertUserErr;

  // Load short history for context (efficient)
  const history = await fetchMentorHistory({ userId, threadId: activeThreadId, limit: 12 });

  const { reply } = await askAgent({
    message,
    history: history.map((m) => ({ role: m.role, content: m.content })),
  });

  const assistantText = (reply ?? '').toString();

  // Store assistant message
  const { error: insertAsstErr } = await supabase.from('mentor_messages').insert({
    user_id: userId,
    thread_id: activeThreadId,
    role: 'assistant',
    content: assistantText,
  });
  if (insertAsstErr) throw insertAsstErr;

  await supabase
    .from('mentor_threads')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', activeThreadId)
    .eq('user_id', userId);

  return assistantText;
}

