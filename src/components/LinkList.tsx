import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { EditLinkDialog } from "./EditLinkDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";

interface Link {
  id: string;
  title: string;
  subtitle: string;
  destinationUrl: string;
  ogImageUrl: string;
  createdAt: string;
  template: string;
  productImageUrl: string;
}

interface LinkListProps {
  links: Link[];
  onLinksChanged: () => void;
}

export const LinkList = ({ links, onLinksChanged }: LinkListProps) => {
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [deletingLink, setDeletingLink] = useState<Link | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCopy = (linkId: string) => {
    const magicLink = `${window.location.origin}/l/${linkId}`;
    navigator.clipboard.writeText(magicLink);
    toast.success("Link copiado para a área de transferência!");
  };

  const handleDeleteConfirm = async () => {
    if (!deletingLink) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase.functions.invoke('delete-link', {
        body: { linkId: deletingLink.id },
      });

      if (error) {
        throw new Error(error.message || "Ocorreu um erro ao deletar o link.");
      }

      toast.success("Link deletado com sucesso!");
      onLinksChanged();
      setDeletingLink(null);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (links.length === 0) {
    return (
      <div className="w-full max-w-4xl text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <p className="text-gray-500 dark:text-gray-400">Você ainda não criou nenhum link.</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">Preencha o formulário acima para começar!</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full max-w-4xl space-y-6">
        <h3 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Seus Links Mágicos</h3>
        {links.map((link) => (
          <Card key={link.id} className="overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3">
              <div className="md:col-span-1 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <img src={link.ogImageUrl} alt={link.title} className="w-full h-full object-cover" />
              </div>
              <div className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-xl">{link.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    <strong>Destino:</strong>
                    <a
                      href={link.destinationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 hover:underline block truncate"
                      title={link.destinationUrl}
                    >
                      {link.destinationUrl}
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Criado em: {new Date(link.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2">
                       <Button variant="outline" size="sm" onClick={() => setEditingLink(link)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleCopy(link.id)}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar Link
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => setDeletingLink(link)}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Deletar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <EditLinkDialog
        link={editingLink}
        open={!!editingLink}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setEditingLink(null);
          }
        }}
        onSuccess={onLinksChanged}
      />
      <AlertDialog open={!!deletingLink} onOpenChange={(isOpen) => !isOpen && setDeletingLink(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso deletará permanentemente o seu link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar Exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};