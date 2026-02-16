export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email required' });

  const timestamp = new Date().toISOString();
  
  // Append to Google Sheet using Apps Script Web App
  const SHEET_WEBHOOK = process.env.SHEET_WEBHOOK;
  
  if (SHEET_WEBHOOK) {
    try {
      await fetch(SHEET_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, timestamp })
      });
    } catch (e) {
      console.error('Sheet webhook failed:', e);
    }
  }

  // Also log to Vercel logs (always works)
  console.log(`REGISTRATION: ${name} | ${email} | ${timestamp}`);
  
  return res.status(200).json({ success: true, name, email, timestamp });
}
