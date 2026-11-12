import 'server-only';

/**
 * Adresse publique du site, utilisée pour les liens envoyés par e-mail.
 * On ne la lit jamais dans les en-têtes de la requête : un attaquant pourrait
 * les falsifier pour faire partir un lien vers son propre site.
 */
export function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}
