"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Wand2 } from "lucide-react";
import { FormSection } from "./FormSection";
import { supabase } from "@/integrations/supabase/client";

interface LinkGeneratorFormProps {
  onLinkCreated: () => void;
}

export function LinkGeneratorForm({ onLinkCreated }: LinkGeneratorFormProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("template1");
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setTitle("");
    setSubtitle("");
    setDestinationUrl("");
    setSelectedTemplate("template1");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destinationUrl) {
      toast.error("Por favor, preencha o título e a URL de destino.");
      return;
    }
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-link', {
        body: {
          title,
          subtitle,
          destinationUrl,
          template: selectedTemplate,
        },
      });

      if (error) {
        throw new Error(error.message || "Ocorreu um erro ao gerar o link.");
      }

      console.log("Link gerado:", data);
      toast.success("Link mágico gerado com sucesso!");
      resetForm();
      onLinkCreated();

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-6 md:p-8">
        <FormSection
          title="Dados do Link"
          description="Estas informações serão exibidas na prévia do link quando compartilhado."
        >
          <div className="space-y-2">
            <Label htmlFor="title">Título Principal</Label>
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
            <Label htmlFor="subtitle">Subtítulo (Opcional)</Label>
            <Input
              id="subtitle"
              placeholder="Ex: Estoque limitado!"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="destinationUrl">URL de Destino</Label>
            <Input
              id="destinationUrl"
              type="url"
              placeholder="https://seu-checkout.com/produto"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              required
            />
          </div>
        </FormSection>

        <FormSection
          title="Aparência"
          description="Escolha o visual que mais combina com sua marca e oferta."
        >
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
                </div>
              </Label>
            </div>
          </RadioGroup>
        </FormSection>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 flex justify-end border-t border-gray-200 dark:border-gray-700">
        <Button type="submit" size="lg" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Gerar Link Mágico
        </Button>
      </div>
    </form>
  );
}