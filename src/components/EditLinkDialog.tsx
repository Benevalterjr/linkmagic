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
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Link {
  id: string;
  title: string;
  subtitle: string;
  destinationUrl: string;
  template: string;
  productImageUrl?: string;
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
  const [productImageUrl, setProductImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (link) {
      setTitle(link.title || "");
      setSubtitle(link.subtitle || "");
      setDestinationUrl(link.destinationUrl || "");
      setProductImageUrl(link.productImageUrl || "");
    }
  }, [link]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link || !title || !destinationUrl || !productImageUrl) {
      toast.error("Por favor, preencha o título, a URL de destino e a URL da imagem.");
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
          productImageUrl,
          template: "default",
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
          <div className="space-y-2">
            <Label htmlFor="edit-productImageUrl">URL da Imagem</Label>
            <Input
              id="edit-productImageUrl"
              type="url"
              value={productImageUrl}
              onChange={(e) => setProductImageUrl(e.target.value)}
              required
            />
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