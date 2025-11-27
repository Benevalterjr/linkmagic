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

function generateLinkPreviewHtml(data) {
  const title = escapeHtml(data.title);
  const description = escapeHtml(data.description);
  const imageUrl = escapeHtml(data.imageUrl);
  const destinationUrl = escapeHtml(data.destinationUrl);
  const pageUrl = escapeHtml(data.pageUrl);

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      
      <meta property="og:type" content="website">
      <meta property="og:url" content="${pageUrl}">
      <meta property="og:title" content="${title}">
      <meta property="og:description" content="${description}">
      <meta property="og:image" content="${imageUrl}">
      <meta property="og:image:width" content="1200">
      <meta property="og:image:height" content="630">

      <meta property="twitter:card" content="summary_large_image">
      <meta property="twitter:url" content="${pageUrl}">
      <meta property="twitter:title" content="${title}">
      <meta property="twitter:description" content="${description}">
      <meta property="twitter:image" content="${imageUrl}">

      <meta http-equiv="refresh" content="0;url=${destinationUrl}">
    </head>
    <body>
      <p>Redirecionando para <a href="${destinationUrl}">${destinationUrl}</a>.</p>
    </body>
    </html>
  `;
}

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