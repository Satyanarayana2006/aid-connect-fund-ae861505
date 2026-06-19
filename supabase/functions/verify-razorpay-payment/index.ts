import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createHmac } from 'node:crypto';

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

    const { donation_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, status } = await req.json();

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: donation } = await admin
      .from('donations')
      .select('*')
      .eq('id', donation_id)
      .maybeSingle();

    if (!donation || donation.donor_id !== userId) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (status === 'failed' || !razorpay_payment_id) {
      await admin.from('donations').update({ payment_status: 'failed' }).eq('id', donation_id);
      return new Response(JSON.stringify({ ok: true, status: 'failed' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify signature: HMAC_SHA256(order_id + '|' + payment_id, key_secret)
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')!;
    const expected = createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      await admin.from('donations').update({ payment_status: 'failed' }).eq('id', donation_id);
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await admin.from('donations').update({
      payment_status: 'succeeded',
      transaction_id: razorpay_payment_id,
      payment_method: 'razorpay',
    }).eq('id', donation_id);

    // Increment beneficiary received_amount
    const { data: ben } = await admin
      .from('beneficiaries')
      .select('received_amount')
      .eq('id', donation.beneficiary_id)
      .maybeSingle();
    if (ben) {
      await admin
        .from('beneficiaries')
        .update({ received_amount: Number(ben.received_amount || 0) + Number(donation.amount) })
        .eq('id', donation.beneficiary_id);
    }

    return new Response(JSON.stringify({ ok: true, status: 'succeeded' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
