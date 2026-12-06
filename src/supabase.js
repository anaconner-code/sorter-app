import { createClient } from '@supabase/supabase-js'

// Reads the project URL and anon key from environment variables (set in
// Vercel and in a local .env file; see .env.example).
//
// Good to know: the "anon" key is DESIGNED to be visible in the browser —
// every Supabase app ships it to users. What actually protects your data
// is Row Level Security (RLS) on the database, which rejects anyone who
// isn't logged in. See SECURITY-SETUP.md for the one-time setup.
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
