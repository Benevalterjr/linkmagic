// @ts-nocheck

// Helper to escape HTML characters
const escapeHtml = (unsafe: string | null) => {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

interface LinkPreviewData {
  pageUrl: string;
  title: string;
  description: string | null;
  imageUrl: string;
  destinationUrl: string;
}

export function generateLinkPreviewHtml(data: LinkPreviewData): string {
  const title = escapeHtml(data.title);
  const description = escapeHtml(data.description);
  const imageUrl = escapeHtml(data.imageUrl);
  const destinationUrl = escapeHtml(data.destinationUrl);
  const pageUrl = escapeHtml(data.pageUrl);

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      
      <meta property="og:type" content="website">
      <meta property="og:url" content="${pageUrl}">
      <meta property="og:title" content="${title}">
      <meta property="og:description" content="${description}">
      <meta property="og:image" content="${imageUrl}">
      <meta property="og:image:width" content="1200">
      <meta property="og:image:height" content="630">

      <meta property="twitter:card" content="summary_large_image">
      <meta property="twitter:url" content="${pageUrl}">
      <meta property="twitter:title" content="${title}">
      <meta property="twitter:description" content="${description}">
      <meta property="twitter:image" content="${imageUrl}">

      <meta http-equiv="refresh" content="0;url=${destinationUrl}">
    </head>
    <body>
      <p>Redirecionando para <a href="${destinationUrl}">${destinationUrl}</a>.</p>
    </body>
    </html>
  `;
}