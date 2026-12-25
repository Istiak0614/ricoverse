// server/src/modules/seo/seo.routes.ts
// GET /api/v1/seo/sitemap.xml          — for Google (the shop serves it as /sitemap.xml, WEB-13)
// GET /api/v1/seo/share/product/:slug  — the preview card for Facebook/WhatsApp robots
import { Router } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { SeoService } from './seo.service';

const router = Router();

router.get(
  '/sitemap.xml',
  catchAsync(async (_req, res) => {
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600');
    res.send(await SeoService.sitemap());
  }),
);

router.get(
  '/share/product/:slug',
  catchAsync(async (req, res) => {
    const html = await SeoService.productShare(String(req.params.slug).toLowerCase());
    res.type('html').set('Cache-Control', 'public, max-age=600');
    res.send(html);
  }),
);

export const SeoRoutes = router;
