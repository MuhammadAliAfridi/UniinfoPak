import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://fuxwduqbylxmtmrolmco.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1eHdkdXFieWx4bXRtcm9sbWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5NDYxNjAsImV4cCI6MjA5NDUyMjE2MH0.IWD87H6i3oN-wBvkO5VhHbppJohyO8weGiZuREJHloc'
);

async function checkSchema() {
  const { data, error } = await supabase.from('universities').select('*').limit(1);
  if (error) {
    console.error('Error:', error.message);
  } else if (data && data.length > 0) {
    console.log('Columns:', Object.keys(data[0]));
  } else {
    console.log('Table empty.');
  }
}

checkSchema();
