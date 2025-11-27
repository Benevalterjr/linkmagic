// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';

/**
 * Gera uma URL do Cloudinary que redimensiona a imagem do produto para as dimensões de OG.
 * @param {string} productImageUrl - A URL da imagem original do produto.
 * @returns {string} A URL da imagem processada pelo Cloudinary.
 */
function generateCloudinaryUrl(productImageUrl: string) {
  const BASE_WIDTH = 1200;
  const BASE_HEIGHT = 630;

  const base = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch`;
  
  // Apenas redimensiona a imagem para preencher o espaço, sem adicionar texto.
  const transformations = `w_${BASE_WIDTH},h_${BASE_HEIGHT},c_fill`;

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

    const ogImageUrl = generateCloudinaryUrl(productImageUrl);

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