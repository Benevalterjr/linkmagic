# Link Mágico - Gerador de Prévias para Redes Sociais

Aplicativo para criar links com prévias personalizadas otimizadas para WhatsApp, Telegram e outras redes sociais.

## Funcionalidades

- ✨ Criação de links com prévias customizadas (título, descrição, imagem)
- 🔗 Redirecionamento automático para URL de destino
- 📱 Otimizado para compartilhamento em redes sociais
- 🎨 Interface moderna e responsiva
- 🔐 Autenticação via Supabase
- ✏️ Edição e gerenciamento de links criados

## Tecnologias

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Database + Auth)
- **Deploy**: Vercel (com API Routes para SSR)
- **Processamento de Imagens**: Cloudinary

## Configuração Local

1. Clone o repositório
2. Instale as dependências:
   ```bash
   pnpm install
   ```

3. Configure as variáveis de ambiente:
   - Copie `.env.example` para `.env`
   - Preencha com suas credenciais do Supabase

4. Execute o servidor de desenvolvimento:
   ```bash
   pnpm dev
   ```

## Deploy na Vercel

1. Faça push do código para o GitHub
2. Importe o projeto na Vercel
3. Configure as variáveis de ambiente:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy automático!

## Como Funciona

### Criação de Links

1. Usuário preenche o formulário com:
   - Título
   - Subtítulo (opcional)
   - URL de destino
   - URL da imagem do produto

2. O sistema gera um "Link Mágico" único (ex: `seu-app.vercel.app/l/abc123`)

### Preview nas Redes Sociais

Quando o link é compartilhado:

1. **Crawlers** (WhatsApp, Facebook, etc.) acessam `/l/abc123`
2. A **API Route da Vercel** (`/api/l/[linkId].ts`) é acionada
3. Busca os dados do link no Supabase
4. Retorna HTML com meta tags Open Graph corretas
5. O crawler lê as meta tags e exibe o card bonito

### Redirecionamento

Quando um **usuário real** clica no link:

1. A mesma API Route retorna o HTML
2. O HTML contém `<meta http-equiv="refresh">` que redireciona automaticamente
3. Usuário é levado para a URL de destino

## Estrutura do Projeto

```
├── api/
│   └── l/
│       └── [linkId].ts          # API Route para preview (SSR)
├── src/
│   ├── components/              # Componentes React
│   ├── pages/                   # Páginas da aplicação
│   ├── integrations/supabase/   # Cliente Supabase
│   └── types/                   # TypeScript types
├── supabase/
│   └── functions/               # Edge Functions (não usadas atualmente)
└── vercel.json                  # Configuração da Vercel
```

## Observações Importantes

- **Localmente**: O preview do WhatsApp não funciona porque os crawlers não conseguem acessar `localhost`
- **Em Produção**: Funciona perfeitamente porque a API Route da Vercel gera o HTML no servidor
- **Teste**: Para testar o preview, você precisa fazer deploy na Vercel

## Suporte

Para dúvidas ou problemas, abra uma issue no repositório.
