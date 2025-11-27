// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';
const CLOUDINARY_BASE_URL = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// Configuração de templates atualizada para melhor aparência
const TEMPLATE_CONFIG = {
  template1: {
    publicId: 'Gemini_Generated_Image_pvjmrdpvjmrdpvjm_ql4na5',
    title: { font: 'Arial', size: 80, color: 'FFFFFF', offsetY: -80, width: 1000 },
    subtitle: { font: 'Arial', size: 50, color: 'EEEEEE', offsetY: 80, width: 800 },
  },
  template2: {
    publicId: 'placeholder_template_2', // SUBSTITUIR
    title: { font: 'Arial', size: 80, color: 'FFFFFF', offsetY: -80, width: 1000 },
    subtitle: { font: 'Arial', size: 50, color: 'DDDDDD', offsetY: 80, width: 800 },
  },
  template3: {
    publicId: 'placeholder_template_3', // SUBSTITUIR
    title: { font: 'Arial', size: 80, color: '00008B', offsetY: -80, width: 1000 },
    subtitle: { font: 'Arial', size: 50, color: '1E90FF', offsetY: 80, width: 800 },
  }
};

// Helper de codificação de URL robusto para Cloudinary
function generateCloudinaryUrl(publicId: string, title: string, subtitle: string | undefined, config: any) {
  const transformations = [];

  const encodeText = (text: string) => {
    // Primeiro, codifica o texto para URL (trata espaços, acentos, etc.).
    // Depois, faz uma codificação dupla em vírgulas e barras para que o Cloudinary
    // não os confunda com separadores de parâmetros.
    return encodeURIComponent(text)
      .replace(/%2C/g, '%252C') // Codificação dupla de vírgulas
      .replace(/%2F/g, '%252F'); // Codificação dupla de barras
  }

  // Transformação do título com largura e ajuste
  const encodedTitle = encodeText(title);
  const titleTransformation = `l_text:${config.title.font}_${config.title.size}_bold:${encodedTitle},co_rgb:${config.title.color},g_center,w_${config.title.width},c_fit,y_${config.title.offsetY}`;
  transformations.push(titleTransformation);

  // Transformação do subtítulo com largura e ajuste
  if (subtitle) {
    const encodedSubtitle = encodeText(subtitle);
    const subtitleTransformation = `l_text:${config.subtitle.font}_${config.subtitle.size}:${encodedSubtitle},co_rgb:${config.subtitle.color},g_center,w_${config.subtitle.width},c_fit,y_${config.subtitle.offsetY}`;
    transformations.push(subtitleTransformation);
  }

  const transformationString = transformations.join('/');
  return `${CLOUDINARY_BASE_URL}/${transformationString}/${publicId}.png`;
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

    const { linkId, title, subtitle, destinationUrl, template } = await req.json();
    if (!title || !destinationUrl || !template) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const config = TEMPLATE_CONFIG[template as keyof typeof TEMPLATE_CONFIG];
    if (!config) {
      return new Response(JSON.stringify({ error: 'Invalid template' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Usando .trim() para remover espaços em branco extras no início ou fim
    const ogImageUrl = generateCloudinaryUrl(config.publicId, title.trim(), subtitle?.trim(), config);

    let data, error;

    if (linkId) {
      // Update existing link
      ({ data, error } = await supabaseClient
        .from('links')
        .update({
          title,
          subtitle,
          destination_url: destinationUrl,
          template,
          og_image_url: ogImageUrl,
        })
        .eq('id', linkId)
        .eq('user_id', user.id) // Security check
        .select()
        .single());
    } else {
      // Insert new link
      ({ data, error } = await supabaseClient
        .from('links')
        .insert({
          user_id: user.id,
          title,
          subtitle,
          destination_url: destinationUrl,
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