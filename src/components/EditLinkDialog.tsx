import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Link {
  id: string;
  title: string;
  subtitle: string;
  destination_url: string;
  template: string;
}

interface EditLinkDialogProps {
  link: Link | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditLinkDialog({ link, open, onOpenChange, onSuccess }: EditLinkDialogProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("template1");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (link) {
      setTitle(link.title || "");
      setSubtitle(link.subtitle || "");
      setDestinationUrl(link.destination_url || "");
      setSelectedTemplate(link.template || "template1");
    }
  }, [link]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link || !title || !destinationUrl) {
      toast.error("Por favor, preencha o título e a URL de destino.");
      return;
    }
    setIsLoading(true);

    try {
      const { error } = await supabase.functions.invoke('generate-link', {
        body: {
          linkId: link.id,
          title,
          subtitle,
          destinationUrl,
          template: selectedTemplate,
        },
      });

      if (error) {
        throw new Error(error.message || "Ocorreu um erro ao atualizar o link.");
      }

      toast.success("Link atualizado com sucesso!");
      onSuccess();
      onOpenChange(false);

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Editar Link Mágico</DialogTitle>
          <DialogDescription>
            Faça alterações no seu link. A imagem de prévia será atualizada.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Título Principal</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-subtitle">Subtítulo (Opcional)</Label>
            <Input
              id="edit-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-destinationUrl">URL de Destino</Label>
            <Input
              id="edit-destinationUrl"
              type="url"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Aparência</Label>
             <RadioGroup
              value={selectedTemplate}
              onValueChange={setSelectedTemplate}
              className="grid grid-cols-3 gap-4 pt-2"
            >
              <div>
                <RadioGroupItem value="template1" id="edit-template1" className="peer sr-only" />
                <Label
                  htmlFor="edit-template1"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-12 bg-gray-200 rounded-md mb-1"></div>
                  <span className="text-xs">Padrão</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="template2" id="edit-template2" className="peer sr-only" />
                <Label
                  htmlFor="edit-template2"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-gray-800 text-white p-2 hover:bg-gray-700 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-12 bg-gray-600 rounded-md mb-1"></div>
                  <span className="text-xs">Escuro</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="template3" id="edit-template3" className="peer sr-only" />
                <Label
                  htmlFor="edit-template3"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-blue-50 p-2 hover:bg-blue-100 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <div className="w-full h-12 bg-blue-200 rounded-md mb-1"></div>
                  <span className="text-xs text-blue-900">Azul</span>
                </Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Salvar Alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}