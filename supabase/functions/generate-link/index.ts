/// <reference types="https://esm.sh/v135/@supabase/functions-js@2.4.1/src/edge-runtime.d.ts" />

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { Cloudinary } from "https://esm.sh/@cloudinary/url-gen@1.19.0";
import { text } from "https://esm.sh/@cloudinary/url-gen@1.19.0/qualifiers/source";
import { Position } from "https://esm.sh/@cloudinary/url-gen@1.19.0/qualifiers/position";
import { compass } from "https://esm.sh/@cloudinary/url-gen@1.19.0/qualifiers/gravity";
import { TextStyle } from "https://esm.sh/@cloudinary/url-gen@1.19.0/qualifiers/textStyle";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Por favor, me forneça os Public IDs das outras duas imagens para substituir os placeholders.
const TEMPLATE_CONFIG: { [key: string]: any } = {
  template1: {
    publicId: 'Gemini_Generated_Image_pvjmrdpvjmrdpvjm_ql4na5',
    title: {
      font: 'Arial',
      size: 70,
      color: '000000',
      position: new Position().gravity(compass('center')).offsetY(-50),
    },
    subtitle: {
      font: 'Arial',
      size: 40,
      color: '555555',
      position: new Position().gravity(compass('center')).offsetY(50),
    }
  },
  template2: {
    publicId: 'placeholder_template_2', // SUBSTITUIR
    title: {
      font: 'Arial',
      size: 70,
      color: 'FFFFFF',
      position: new Position().gravity(compass('center')).offsetY(-50),
    },
    subtitle: {
      font: 'Arial',
      size: 40,
      color: 'DDDDDD',
      position: new Position().gravity(compass('center')).offsetY(50),
    }
  },
  template3: {
    publicId: 'placeholder_template_3', // SUBSTITUIR
    title: {
      font: 'Arial',
      size: 70,
      color: '00008B',
      position: new Position().gravity(compass('center')).offsetY(-50),
    },
    subtitle: {
      font: 'Arial',
      size: 40,
      color: '1E90FF',
      position: new Position().gravity(compass('center')).offsetY(50),
    }
  }
};

const CLOUDINARY_CLOUD_NAME = 'dm7142snq';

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

    const config = TEMPLATE_CONFIG[template];
    if (!config) {
      return new Response(JSON.stringify({ error: 'Invalid template' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const cld = new Cloudinary({ cloud: { cloudName: CLOUDINARY_CLOUD_NAME } });
    const cldImage = cld.image(config.publicId);

    cldImage.overlay(
      text(
        encodeURIComponent(title),
        new TextStyle(config.title.font, config.title.size).fontWeight('bold')
      )
      .textColor(`#${config.title.color}`)
      .position(config.title.position)
    );

    if (subtitle) {
      cldImage.overlay(
        text(
          encodeURIComponent(subtitle),
          new TextStyle(config.subtitle.font, config.subtitle.size)
        )
        .textColor(`#${config.subtitle.color}`)
        .position(config.subtitle.position)
      );
    }

    const ogImageUrl = cldImage.toURL();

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