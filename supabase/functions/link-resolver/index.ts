// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper to escape HTML characters
const escapeHtml = (unsafe) => {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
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

    // Use the ANON KEY because we've set up a public read policy (RLS)
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { data: link, error } = await supabaseClient
      .from('links')
      .select('id, title, subtitle, destination_url, og_image_url')
      .eq('id', linkId)
      .single();

    if (error || !link) {
      console.error('Error fetching link or link not found:', error);
      const siteUrl = new URL(req.url).origin;
      return new Response(
        `<html><head><title>Not Found</title></head><body>Redirecting...<script>window.location.replace("${siteUrl}/404");</script></body></html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    const pageUrl = `${url.origin}/l/${link.id}`;
    const title = escapeHtml(link.title);
    const description = escapeHtml(link.subtitle);
    const imageUrl = escapeHtml(link.og_image_url);
    const destinationUrl = escapeHtml(link.destination_url);

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        
        <!-- Open Graph / Facebook -->
        <meta property="og:type" content="website">
        <meta property="og:url" content="${pageUrl}">
        <meta property="og:title" content="${title}">
        <meta property="og:description" content="${description}">
        <meta property="og:image" content="${imageUrl}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">

        <!-- Twitter -->
        <meta property="twitter:card" content="summary_large_image">
        <meta property="twitter:url" content="${pageUrl}">
        <meta property="twitter:title" content="${title}">
        <meta property="twitter:description" content="${description}">
        <meta property="twitter:image" content="${imageUrl}">

        <script type="text/javascript">
          window.location.replace("${destinationUrl}");
        </script>
      </head>
      <body>
        <noscript>
          <p>Redirecting to <a href="${destinationUrl}">${destinationUrl}</a>.</p>
        </noscript>
        <p>Please wait while we redirect you...</p>
      </body>
      </html>
    `;

    return new Response(html, {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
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