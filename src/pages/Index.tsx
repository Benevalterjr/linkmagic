import { LinkGeneratorForm } from "@/components/LinkGeneratorForm";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { useSession } from "@/hooks/use-session";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, LogOut } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { LinkList } from "@/components/LinkList";
import { Link } from "@/types";

const Index = () => {
  const { session, loading } = useSession();
  const [links, setLinks] = useState<Link[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const fetchLinks = useCallback(async () => {
    if (!session) return;
    setLinksLoading(true);
    try {
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mappedLinks: Link[] = data.map((link: {
          id: string;
          title: string;
          subtitle: string | null;
          destination_url: string;
          og_image_url: string;
          created_at: string;
          template: string;
          product_image_url: string;
        }) => ({
          id: link.id,
          title: link.title,
          subtitle: link.subtitle,
          destinationUrl: link.destination_url,
          ogImageUrl: link.og_image_url,
          createdAt: link.created_at,
          template: link.template,
          productImageUrl: link.product_image_url,
        }));
        setLinks(mappedLinks);
      } else {
        setLinks([]);
      }
    } catch (error) {
      console.error("Error fetching links:", error);
    } finally {
      setLinksLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      fetchLinks();
    }
  }, [session, fetchLinks]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col">
      <header className="w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto flex justify-between items-center p-4">
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">Link Mágico</h1>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>
      <main className="w-full flex-grow flex flex-col items-center p-4 sm:p-6 md:p-8 space-y-12">
        <div className="w-full max-w-4xl text-left">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Gerador de Links</h2>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">Crie prévias de links otimizadas para conversão.</p>
        </div>
        <LinkGeneratorForm onLinkCreated={fetchLinks} />

        <div className="w-full max-w-4xl">
          {linksLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <LinkList links={links} onLinksChanged={fetchLinks} />
          )}
        </div>
      </main>
      <footer className="w-full mt-8">
        <MadeWithDyad />
      </footer>
    </div>
  );
};

export default Index;