// @ts-nocheck

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';
const CLOUDINARY_BASE_URL = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// Simplified config for manual URL building
const TEMPLATE_CONFIG = {
  template1: {
    publicId: 'Gemini_Generated_Image_pvjmrdpvjmrdpvjm_ql4na5',
    title: { font: 'Arial', size: 70, color: '000000', offsetY: -50 },
    subtitle: { font: 'Arial', size: 40, color: '555555', offsetY: 50 },
  },
  template2: {
    publicId: 'placeholder_template_2', // SUBSTITUIR
    title: { font: 'Arial', size: 70, color: 'FFFFFF', offsetY: -50 },
    subtitle: { font: 'Arial', size: 40, color: 'DDDDDD', offsetY: 50 },
  },
  template3: {
    publicId: 'placeholder_template_3', // SUBSTITUIR
    title: { font: 'Arial', size: 70, color: '00008B', offsetY: -50 },
    subtitle: { font: 'Arial', size: 40, color: '1E90FF', offsetY: 50 },
  }
};

// Helper to build the URL manually
function generateCloudinaryUrl(publicId: string, title: string, subtitle: string | undefined, config: any) {
  const transformations = [];

  // Cloudinary requires special encoding for text overlays
  const encodeText = (text: string) => {
    return encodeURIComponent(text).replace(/,/g, '%252C').replace(/\//g, '%252F');
  }

  // Title transformation
  const encodedTitle = encodeText(title);
  const titleTransformation = `l_text:${config.title.font}_${config.title.size}_bold:${encodedTitle},co_rgb:${config.title.color},g_center,y_${config.title.offsetY}`;
  transformations.push(titleTransformation);

  // Subtitle transformation (if it exists)
  if (subtitle) {
    const encodedSubtitle = encodeText(subtitle);
    const subtitleTransformation = `l_text:${config.subtitle.font}_${config.subtitle.size}:${encodedSubtitle},co_rgb:${config.subtitle.color},g_center,y_${config.subtitle.offsetY}`;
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

    const { title, subtitle, destinationUrl, template } = await req.json();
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

    const ogImageUrl = generateCloudinaryUrl(config.publicId, title, subtitle, config);

    const { data: newLink, error } = await supabaseClient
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
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      throw error;
    }

    return new Response(JSON.stringify(newLink), {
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