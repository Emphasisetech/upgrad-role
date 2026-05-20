# ai-agent (Supabase Edge Function)

## Deploy

```bash
supabase functions deploy ai-agent
```

## Enable real AI replies (optional)

Set the secret in your Supabase project:

```bash
supabase secrets set OPENAI_API_KEY=YOUR_KEY
```

If `OPENAI_API_KEY` is not set, the function will still respond with a safe placeholder reply so the frontend integration works.

