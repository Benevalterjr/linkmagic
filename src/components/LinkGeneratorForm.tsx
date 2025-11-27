"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  const [productImageUrl, setProductImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setTitle("");
    setSubtitle("");
    setDestinationUrl("");
    setProductImageUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destinationUrl || !productImageUrl) {
      toast.error("Por favor, preencha o título, a URL de destino e a URL da imagem.");
      return;
    }
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-link', {
        body: {
          title,
          subtitle,
          destinationUrl,
          productImageUrl,
          template: "default",
        },
      });

      if (error) {
        throw new Error(error.message || "Ocorreu um erro ao gerar o link.");
      }

      console.log("Link gerado:", data);
      toast.success("Link mágico gerado com sucesso!");
      resetForm();
      onLinkCreated();

    } catch (error) {
      const message = error instanceof Error ? error.message : "Ocorreu um erro ao gerar o link.";
      toast.error(message);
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
          title="Imagem do Produto"
          description="Forneça a URL da imagem principal do produto. Ela aparecerá na prévia."
        >
          <div className="space-y-2">
            <Label htmlFor="productImageUrl">URL da Imagem</Label>
            <Input
              id="productImageUrl"
              type="url"
              placeholder="https://seu-site.com/imagem-produto.jpg"
              value={productImageUrl}
              onChange={(e) => setProductImageUrl(e.target.value)}
              required
            />
          </div>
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