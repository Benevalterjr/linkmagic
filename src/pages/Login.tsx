import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { Navigate } from 'react-router-dom';
import { useSession } from '@/hooks/use-session';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from 'lucide-react';

const Login = () => {
  const { session } = useSession();

  if (session) {
    return <Navigate to="/" />;
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
            <h1 className="text-3xl font-bold">Bem-vindo!</h1>
            <p className="text-gray-500">Acesse sua conta para criar seus links.</p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Login sem senha!</AlertTitle>
          <AlertDescription>
            Digite seu e-mail e enviaremos um link mágico para você acessar sua conta. É simples, rápido e seguro.
          </AlertDescription>
        </Alert>

        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={[]}
          theme="light"
          view="magic_link"
          showLinks={false}
        />
      </div>
    </div>
  );
};

export default Login;