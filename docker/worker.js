const { createClient } = require('@supabase/supabase-js');
const { chromium } = require('playwright');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function runWorker() {
  while (true) {
    try {
      // 1. Fetch pending jobs (Found status)
      const { data: job, error } = await supabase
        .from('applications')
        .select('*')
        .eq('status', 'Found')
        .limit(1)
        .single();

if (error && error.code === 'PGRST116') {
        await new Promise(r => setTimeout(r, 60000));
        continue;
      }

      // 2. Update status to 'Applying'
      await supabase.from('applications').update({ status: 'Applying' }).eq('id', job.id);

      // 3. Launch Browser
      const browser = await chromium.launch({ headless: true });
      const context = await browser.newContext();
      const page = await context.newPage();

      try {
        await page.goto(job.job_url, { waitUntil: 'networkidle' });

        // Simple 'Apply' Automation Logic
        // In reality, this needs to be more complex to handle different job boards
        // For now, it's a template that you can refine for your favorite boards
        
        // Example: Try to find common application fields
        // This is a generic 'Lazy' filler - you can refine per site
        const inputs = await page.$$('input, textarea');
        for (const input of inputs) {
          const placeholder = (await input.getAttribute('placeholder'))?.toLowerCase() || "";
          const name = (await input.getAttribute('name'))?.toLowerCase() || "";
          
          if (name.includes('name') || placeholder.includes('name')) {
            await input.fill("System Applicant");
          } else if (name.includes('email') || placeholder.includes('email')) {
            await input.fill("test@example.com");
          } else if (name.includes('letter') || placeholder.includes('cover')) {
            await input.fill(job.cover_letter || "I am very interested in this role.");
          }
        }

        // Application form filled. (Submit is left commented — no auto-submit.)
        // await page.click('button[type="submit"]'); // Careful with auto-clicking!

        // 4. Update status to 'Applied'
        await supabase.from('applications').update({ 
          status: 'Applied',
          updated_at: new Date().toISOString() 
        }).eq('id', job.id);

      } catch (applyError) {
        console.error("❌ Application failed:", applyError);
        await supabase.from('applications').update({ status: 'Failed', notes: applyError.message }).eq('id', job.id);
      } finally {
        await browser.close();
      }

    } catch (err) {
      console.error("Critical Worker Error:", err);
      await new Promise(r => setTimeout(r, 10000));
    }
  }
}

runWorker();
