// Connects the app to Supabase. Both values are meant to be public: the database rules in supabase/migrations protect the data.
// Find them in Supabase under Project Settings > API Keys (publishable key) and Data API (project URL).
// Never put a secret key (sb_secret_... or service_role) in this file.
export const SUPABASE_URL = 'https://ytjeosjnvhcbcnzokzle.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_-Lx3gD5BqoVmUZzo_V62SA_KpUgKvKT';
// Set to true after turning on Google under Authentication > Sign In / Providers.
export const GOOGLE_SIGN_IN = false;
