import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claims, error: authErr } = await supabase.auth.getClaims(token);
    if (authErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = claims.claims.sub;

    const body = await req.json();
    const { beneficiary_id, amount, message, anonymous } = body;

    const amt = Number(amount);
    if (!beneficiary_id || !amt || amt <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const keyId = Deno.env.get('RAZORPAY_KEY_ID')!;
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')!;
    const basicAuth = btoa(`${keyId}:${keySecret}`);

    // Create donation row first (pending)
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: donation, error: dErr } = await admin
      .from('donations')
      .insert({
        donor_id: userId,
        beneficiary_id,
        amount: amt,
        message: message || null,
        anonymous: !!anonymous,
        payment_status: 'pending',
      })
      .select()
      .single();

    if (dErr || !donation) {
      return new Response(JSON.stringify({ error: dErr?.message || 'DB error' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create Razorpay order
    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amt * 100), // in paise
        currency: 'INR',
        receipt: donation.id,
        notes: { donation_id: donation.id, beneficiary_id, donor_id: userId },
      }),
    });

    const order = await orderRes.json();
    if (!orderRes.ok) {
      await admin.from('donations').update({ payment_status: 'failed' }).eq('id', donation.id);
      return new Response(JSON.stringify({ error: order?.error?.description || 'Razorpay error' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await admin.from('donations').update({ transaction_id: order.id }).eq('id', donation.id);

    return new Response(JSON.stringify({
      donation_id: donation.id,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
