import { createRequire as VPV_createRequire } from "node:module";
import { fileURLToPath as VPV_fileURLToPath } from "node:url";
import { dirname as VPV_dirname } from "node:path";
const require = VPV_createRequire(import.meta.url);
const __filename = VPV_fileURLToPath(import.meta.url);
const __dirname = VPV_dirname(__filename);


// api/l/[linkId].ts
var escapeHtml = (unsafe) => {
  if (!unsafe) return "";
  return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
};
async function handler(req, res) {
  const { linkId } = req.query;
  if (!linkId || typeof linkId !== "string") {
    return res.status(400).send("Link ID is required");
  }
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      console.error("Missing Supabase environment variables");
      return res.status(500).send("Server configuration error");
    }
    const response = await fetch(
      `${supabaseUrl}/rest/v1/links?id=eq.${linkId}&select=id,title,subtitle,destination_url,og_image_url`,
      {
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json"
        }
      }
    );
    if (!response.ok) {
      console.error("Supabase request failed:", response.status);
      return res.redirect(302, "/404");
    }
    const data = await response.json();
    const link = data[0];
    if (!link) {
      return res.redirect(302, "/404");
    }
    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const pageUrl = `${protocol}://${host}/l/${link.id}`;
    const html = `
<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(link.title)}</title>
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${escapeHtml(pageUrl)}">
    <meta property="og:title" content="${escapeHtml(link.title)}">
    <meta property="og:description" content="${escapeHtml(link.subtitle || link.title)}">
    <meta property="og:image" content="${escapeHtml(link.og_image_url)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:url" content="${escapeHtml(pageUrl)}">
    <meta name="twitter:title" content="${escapeHtml(link.title)}">
    <meta name="twitter:description" content="${escapeHtml(link.subtitle || link.title)}">
    <meta name="twitter:image" content="${escapeHtml(link.og_image_url)}">
    
    <!-- Instant redirect for users -->
    <meta http-equiv="refresh" content="0;url=${escapeHtml(link.destination_url)}">
    
    <style>
      body {
        font-family: system-ui, -apple-system, sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        margin: 0;
        background: #f3f4f6;
        color: #1f2937;
      }
      .container {
        text-align: center;
        padding: 2rem;
      }
      .spinner {
        border: 3px solid #e5e7eb;
        border-top: 3px solid #3b82f6;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        animation: spin 1s linear infinite;
        margin: 0 auto 1rem;
      }
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      a {
        color: #3b82f6;
        text-decoration: none;
      }
      a:hover {
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="spinner"></div>
      <h1>Redirecionando...</h1>
      <p>Voc\xEA ser\xE1 redirecionado automaticamente.</p>
      <p>Se n\xE3o for redirecionado, <a href="${escapeHtml(link.destination_url)}">clique aqui</a>.</p>
    </div>
    
    <script>
      // Fallback redirect via JavaScript
      setTimeout(function() {
        window.location.href = "${escapeHtml(link.destination_url)}";
      }, 100);
    </script>
  </body>
</html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.status(200).send(html);
  } catch (error) {
    console.error("Error in link preview handler:", error);
    res.status(500).send("Internal server error");
  }
}
export {
  handler as default
};
