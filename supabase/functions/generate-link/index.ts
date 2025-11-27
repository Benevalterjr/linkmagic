// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';
const CLOUDINARY_BASE_URL = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// Função robusta para gerar a URL da imagem no Cloudinary
function generateCloudinaryUrl(title: string, subtitle: string | undefined, productImageUrl: string, destinationUrl: string) {
  const BASE_WIDTH = 1200;
  const BASE_HEIGHT = 630;
  const IMAGE_WIDTH = 600;
  const PADDING = 60;
  const TEXT_WIDTH = BASE_WIDTH - IMAGE_WIDTH - PADDING;

  const encodeText = (text: string) => {
    return encodeURIComponent(text)
      .replace(/%2C/g, '%252C')
      .replace(/%2F/g, '%252F');
  };

  const encodeUrlForFetch = (url: string) => {
    try {
      return btoa(url);
    } catch (e) {
      console.error("Error encoding URL for fetch:", e);
      return "";
    }
  };

  const transformations = [];

  // 1. Base da imagem (canvas branco)
  transformations.push(`w_${BASE_WIDTH},h_${BASE_HEIGHT},c_fill,b_rgb:FFFFFF`);

  // 2. Imagem do produto à esquerda
  const encodedProductImageUrl = encodeUrlForFetch(productImageUrl);
  if (encodedProductImageUrl) {
    transformations.push(`l_fetch:${encodedProductImageUrl}/w_${IMAGE_WIDTH},h_${BASE_HEIGHT},c_fill,g_west`);
  }

  // 3. Título à direita
  const encodedTitle = encodeText(title);
  transformations.push(`l_text:Arial_65_bold:${encodedTitle},co_rgb:000000,w_${TEXT_WIDTH},c_fit,g_east,x_${PADDING}`);

  // 4. Subtítulo (se existir)
  if (subtitle) {
    const encodedSubtitle = encodeText(subtitle);
    transformations.push(`l_text:Arial_45:${encodedSubtitle},co_rgb:555555,w_${TEXT_WIDTH},c_fit,g_east,x_${PADDING},y_100`);
  }
  
  // 5. Domínio do site no canto inferior direito
  try {
    const domain = new URL(destinationUrl).hostname.replace('www.', '');
    const encodedDomain = encodeText(domain);
    transformations.push(`l_text:Arial_30:${encodedDomain},co_rgb:888888,g_south_east,x_${PADDING},y_${PADDING}`);
  } catch (e) {
    // Ignora se a URL de destino for inválida
  }

  const transformationString = transformations.join('/');
  // FIX: Use sample.jpg as the base image, which is guaranteed to exist.
  return `${CLOUDINARY_BASE_URL}/${transformationString}/v1/sample.jpg`;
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