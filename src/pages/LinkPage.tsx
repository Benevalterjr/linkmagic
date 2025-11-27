import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

const LinkPage = () => {
  const { linkId } = useParams<{ linkId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLinkAndRedirect = async () => {
      if (!linkId) {
        navigate('/404');
        return;
      }

      // Busca os dados do link no Supabase
      const { data, error: dbError } = await supabase
        .from('links')
        .select('destination_url, title, og_image_url')
        .eq('id', linkId)
        .single();

      if (dbError || !data) {
        console.error("Link não encontrado:", dbError);
        navigate('/404');
        return;
      }

      // Atualiza as meta tags do HTML para a prévia
      document.title = data.title;
      
      const ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      ogTitle.content = data.title;
      document.head.appendChild(ogTitle);

      const ogImage = document.createElement('meta');
      ogImage.setAttribute('property', 'og:image');
      ogImage.content = data.og_image_url;
      document.head.appendChild(ogImage);
      
      const ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      ogUrl.content = window.location.href;
      document.head.appendChild(ogUrl);

      // Redireciona o usuário para o destino final
      window.location.replace(data.destination_url);
    };

    fetchLinkAndRedirect();
  }, [linkId, navigate]);

  // Este conteúdo é exibido por um breve momento antes do redirecionamento
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <Loader2 className="h-12 w-12 animate-spin text-gray-500" />
      <p className="mt-4 text-gray-600">Redirecionando para o seu destino...</p>
    </div>
  );
};

export default LinkPage;