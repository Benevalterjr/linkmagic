// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { generateLinkPreviewHtml } from './html-generator.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const linkId = url.searchParams.get('linkId');

    if (!linkId) {
      return new Response("Link ID is required", { status: 400 });
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { data: link, error } = await supabaseClient
      .from('links')
      .select('id, title, subtitle, destination_url, og_image_url')
      .eq('id', linkId)
      .single();

    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    const protocol = host?.includes('localhost') ? 'http' : 'https';
    const siteUrl = `${protocol}://${host}`;

    if (error || !link) {
      console.error('Error fetching link or link not found:', error);
      return new Response(
        `<html><head><title>Not Found</title><meta http-equiv="refresh" content="0;url=${siteUrl}/404"></head><body>Redirecting...</body></html>`,
        { 
          headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
          status: 404 
        }
      );
    }

    const html = generateLinkPreviewHtml({
      pageUrl: `${siteUrl}/l/${link.id}`,
      title: link.title,
      description: link.subtitle,
      imageUrl: link.og_image_url,
      destinationUrl: link.destination_url,
    });
    
    const headers = new Headers(corsHeaders);
    headers.set('Content-Type', 'text/html; charset=utf-8');

    return new Response(html, {
      headers: headers,
      status: 200,
    });

  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});