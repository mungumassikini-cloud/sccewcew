
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ukbhohrwqulxkvqgmlhe.supabase.co';
const supabaseKey = 'sb_publishable_hEFx5exPJpcGKavD9GibrA_lmdQe6np';

export const supabase = createClient(supabaseUrl, supabaseKey);
