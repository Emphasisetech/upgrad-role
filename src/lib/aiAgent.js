import { supabase } from './supabaseClient';

/**
 * Efficient AI integration pattern:
 * - Call a Supabase Edge Function (keeps model API keys server-side)
 * - Stream is optional; this is a simple request/response wrapper for now
 */
export async function askAgent({ message, history = [] }) {
  const payload = {
    message,
    history,
  };

  const { data, error } = await supabase.functions.invoke('ai-agent', {
    body: payload,
  });

  if (error) throw error;
  // Expected shape: { reply: string }
  return data;
}

