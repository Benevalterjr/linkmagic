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

export function LinkGeneratorForm() {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("template1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destinationUrl) {
      toast.error("Por favor, preencha o título e a URL de destino.");
      return;
    }
    // Por enquanto, vamos apenas mostrar os dados no console.
    // O próximo passo será enviar isso para o backend.
    console.log({
      title,
      subtitle,
      destinationUrl,
      selectedTemplate,
    });
    toast.success("Link gerado com sucesso! (Simulação)");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Gerador de Links para WhatsApp</CardTitle>
        <CardDescription>
          Crie prévias perfeitas para suas ofertas em segundos.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Título da Oferta</Label>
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
            <Label htmlFor="subtitle">Subtítulo / CTA (Opcional)</Label>
            <Input
              id="subtitle"
              placeholder="Ex: Clique e compre agora!"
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
          <div className="space-y-3">
            <Label>Escolha um Template</Label>
            <RadioGroup
              defaultValue="template1"
              className="grid grid-cols-3 gap-4"
              onValueChange={setSelectedTemplate}
            >
              <div>
                <RadioGroupItem value="template1" id="template1" className="peer sr-only" />
                <Label
                  htmlFor="template1"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="w-full h-20 bg-gray-200 rounded-sm flex items-center justify-center text-sm text-gray-500">Template 1</div>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="template2" id="template2" className="peer sr-only" />
                <Label
                  htmlFor="template2"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="w-full h-20 bg-gray-700 rounded-sm flex items-center justify-center text-sm text-gray-200">Template 2</div>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="template3" id="template3" className="peer sr-only" />
                <Label
                  htmlFor="template3"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="w-full h-20 bg-blue-200 rounded-sm flex items-center justify-center text-sm text-blue-800">Template 3</div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full">
            Gerar Link Mágico
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}