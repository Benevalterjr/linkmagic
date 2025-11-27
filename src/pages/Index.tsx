import { LinkGeneratorForm } from "@/components/LinkGeneratorForm";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Index = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <main className="w-full flex-grow flex items-center justify-center">
        <LinkGeneratorForm />
      </main>
      <footer className="w-full">
        <MadeWithDyad />
      </footer>
    </div>
  );
};

export default Index;