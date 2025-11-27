import { LinkGeneratorForm } from "@/components/LinkGeneratorForm";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { useSession } from "@/hooks/use-session";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, LogOut } from "lucide-react";

const Index = () => {
  const { session, loading } = useSession();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <header className="w-full max-w-5xl mx-auto flex justify-between items-center p-4 sm:p-6">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">Link Mágico</h1>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" />
          Sair
        </Button>
      </header>
      <main className="w-full flex-grow flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-2xl text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Crie Links de WhatsApp Vendedores</h2>
            <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">Transforme URLs comuns em prévias atraentes e otimizadas para conversão com apenas alguns cliques.</p>
        </div>
        <LinkGeneratorForm />
      </main>
      <footer className="w-full">
        <MadeWithDyad />
      </footer>
    </div>
  );
};

export default Index;