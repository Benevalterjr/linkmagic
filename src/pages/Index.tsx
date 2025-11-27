import { LinkGeneratorForm } from "@/components/LinkGeneratorForm";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { useSession } from "@/hooks/use-session";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { session, loading } = useSession();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center p-4">
      <header className="w-full max-w-2xl flex justify-between items-center py-4">
        <h1 className="text-lg font-semibold">Seus Links</h1>
        <Button variant="outline" onClick={handleSignOut}>
          Sair
        </Button>
      </header>
      <main className="w-full flex-grow flex flex-col items-center justify-center">
        <LinkGeneratorForm />
      </main>
      <footer className="w-full">
        <MadeWithDyad />
      </footer>
    </div>
  );
};

export default Index;