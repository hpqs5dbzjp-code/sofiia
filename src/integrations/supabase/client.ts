import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cpermfyaorfetjeqofbk.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwZXJtZnlhb3JmZXRqZXFvZmJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyMDg3MzUsImV4cCI6MjA3ODc4NDczNX0.RDhIYLF8ByhyRomhidv2wejbNtN3MCSrJXkGXUkSzwU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);