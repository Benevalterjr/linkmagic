// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';

function generateCloudinaryUrl(title: string, subtitle: string | undefined, productImageUrl: string, destinationUrl: string) {
  const BASE_HEIGHT = 630;
  const TEXT_BOX_WIDTH = 520;
  const PADDING = 40;

  const encodeText = (text: string) => {
    return encodeURIComponent(text)
      .replace(/%2C/g, '%252C')
      .replace(/%2F/g, '%252F');
  };

  const encodedTitle = encodeText(title);
  const encodedSubtitle = subtitle ? encodeText(subtitle) : null;

  let domain = "";
  try {
    domain = new URL(destinationUrl).hostname.replace("www.", "");
  } catch (_) {}

  const encodedDomain = encodeText(domain);

  // Imagem remota vira o fundo principal via /image/fetch
  const base = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch`;

  const transformations = [
    // Redimensiona imagem original como metade da tela à esquerda
    `w_600,h_${BASE_HEIGHT},c_fill,g_west`,

    // Título
    `l_text:Arial_65_bold:${encodedTitle},co_rgb:000000,w_${TEXT_BOX_WIDTH},c_fit,g_east,x_${PADDING}`,

    // Subtítulo (se tiver)
    subtitle
      ? `l_text:Arial_45:${encodedSubtitle},co_rgb:555555,w_${TEXT_BOX_WIDTH},c_fit,g_east,x_${PADDING},y_100`
      : "",

    // Domínio no canto inferior direito
    domain
      ? `l_text:Arial_30:${encodedDomain},co_rgb:888888,g_south_east,x_${PADDING},y_${PADDING}`
      : ""
  ]
    .filter(Boolean)
    .join("/");

  return `${base}/${transformations}/${productImageUrl}`;
}


serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { linkId, title, subtitle, destinationUrl, productImageUrl, template } = await req.json();
    if (!title || !destinationUrl || !productImageUrl) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ogImageUrl = generateCloudinaryUrl(title.trim(), subtitle?.trim(), productImageUrl, destinationUrl);

    let data, error;

    if (linkId) {
      // Atualiza link existente
      ({ data, error } = await supabaseClient
        .from('links')
        .update({
          title,
          subtitle,
          destination_url: destinationUrl,
          product_image_url: productImageUrl,
          template,
          og_image_url: ogImageUrl,
        })
        .eq('id', linkId)
        .eq('user_id', user.id)
        .select()
        .single());
    } else {
      // Insere novo link
      ({ data, error } = await supabaseClient
        .from('links')
        .insert({
          user_id: user.id,
          title,
          subtitle,
          destination_url: destinationUrl,
          product_image_url: productImageUrl,
          template,
          og_image_url: ogImageUrl,
        })
        .select()
        .single());
    }

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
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