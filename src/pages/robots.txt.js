import { varlik } from '../veri/metin.js';
export const GET = ({ site }) => new Response(`User-agent: *
Allow: /

Sitemap: ${new URL(varlik('/sitemap.xml'), site).href}
`);
