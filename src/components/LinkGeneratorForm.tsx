"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Wand2 } from "lucide-react";

export function LinkGeneratorForm() {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("template1");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destinationUrl) {
      toast.error("Por favor, preencha o título e a URL de destino.");
      return;
    }
    setIsLoading(true);
    // Simulação de chamada de API
    setTimeout(() => {
      console.log({
        title,
        subtitle,
        destinationUrl,
        selectedTemplate,
      });
      toast.success("Link gerado com sucesso! (Simulação)");
      setIsLoading(false);
    }, 1500);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Gerador de Links</CardTitle>
        <CardDescription>
          Preencha os campos abaixo para criar sua prévia personalizada.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-8">
          <div className="space-y-2">
            <Label htmlFor="title">Título Principal</Label>
            <p className="text-sm text-muted-foreground">
              Este será o título em destaque na prévia do link. (Máx. 80 caracteres)
            </p>
            <Input
              id="title"
              placeholder="Ex: Tênis de Corrida com 50% OFF"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subtitle">Subtítulo / Chamada para Ação (Opcional)</Label>
             <p className="text-sm text-muted-foreground">
              Uma descrição curta ou um CTA como "Clique e compre agora!".
            </p>
            <Input
              id="subtitle"
              placeholder="Ex: Estoque limitado!"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="destinationUrl">URL de Destino</Label>
             <p className="text-sm text-muted-foreground">
              O link final para onde o usuário será redirecionado.
            </p>
            <Input
              id="destinationUrl"
              type="url"
              placeholder="https://seu-checkout.com/produto"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              required
            />
          </div>
          <div className="space-y-4">
            <Label>Escolha um Template Visual</Label>
             <p className="text-sm text-muted-foreground">
              Selecione o layout para a prévia do seu link.
            </p>
            <RadioGroup
              defaultValue="template1"
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
              onValueChange={setSelectedTemplate}
              value={selectedTemplate}
            >
              {/* Template 1 */}
              <div>
                <RadioGroupItem value="template1" id="template1" className="peer sr-only" />
                <Label
                  htmlFor="template1"
                  className="flex flex-col rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-24 bg-gray-200 rounded-md mb-2"></div>
                  <div className="space-y-1 text-left">
                    <p className="text-sm font-bold truncate">Título da Oferta</p>
                    <p className="text-xs text-gray-500 truncate">Subtítulo da oferta aqui...</p>
                    <p className="text-xs text-gray-400">seusite.com</p>
                  </div>
                </Label>
              </div>
              {/* Template 2 */}
              <div>
                <RadioGroupItem value="template2" id="template2" className="peer sr-only" />
                <Label
                  htmlFor="template2"
                  className="flex flex-col rounded-lg border-2 border-muted bg-gray-800 text-white p-3 hover:bg-gray-700 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-24 bg-gray-600 rounded-md mb-2"></div>
                  <div className="space-y-1 text-left">
                    <p className="text-sm font-bold truncate">Título da Oferta</p>
                    <p className="text-xs text-gray-300 truncate">Subtítulo da oferta aqui...</p>
                    <p className="text-xs text-gray-500">seusite.com</p>
                  </div>
                </Label>
              </div>
              {/* Template 3 */}
              <div>
                <RadioGroupItem value="template3" id="template3" className="peer sr-only" />
                <Label
                  htmlFor="template3"
                  className="flex flex-col rounded-lg border-2 border-muted bg-blue-50 p-3 hover:bg-blue-100 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-24 bg-blue-200 rounded-md mb-2"></div>
                  <div className="space-y-1 text-left">
                    <p className="text-sm font-bold text-blue-900 truncate">Título da Oferta</p>
                    <p className="text-xs text-blue-700 truncate">Subtítulo da oferta aqui...</p>
                    <p className="text-xs text-blue-400">seusite.com</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Gerar Link Mágico
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}