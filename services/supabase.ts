
import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase credentials
// Usually handled via environment variables in a real project
const SUPABASE_URL = 'https://gtmmxawsdizikagnhwhz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_eVLy5emwW3GwpWMLO4Vw1w_SMZ9OkYa';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
