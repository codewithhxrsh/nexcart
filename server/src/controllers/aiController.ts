import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export const smartSearch = async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ status: 'error', message: 'Search query parameter required' });
    }

    const products = await prisma.product.findMany({
      include: { category: true },
    });

    const lowerQuery = query.toLowerCase();

    // Intent parsing logic
    const matchedProducts = products.filter((p) => {
      const titleMatch = p.title.toLowerCase().includes(lowerQuery);
      const descMatch = p.description.toLowerCase().includes(lowerQuery);
      const categoryMatch = p.category.name.toLowerCase().includes(lowerQuery);

      let priceMatch = true;
      if (lowerQuery.includes('under 300') || lowerQuery.includes('budget')) {
        priceMatch = (p.discountPrice || p.price) < 300;
      } else if (lowerQuery.includes('under 200')) {
        priceMatch = (p.discountPrice || p.price) < 200;
      }

      return (titleMatch || descMatch || categoryMatch) && priceMatch;
    });

    const parsed = matchedProducts.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
      aiPros: p.aiPros ? JSON.parse(p.aiPros) : [],
      aiCons: p.aiCons ? JSON.parse(p.aiCons) : [],
    }));

    res.status(200).json({
      status: 'success',
      intentSummary: `Parsed request for: "${query}"`,
      matchCount: parsed.length,
      data: parsed,
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const { categoryId } = req.query;

    const recommendations = await prisma.product.findMany({
      where: categoryId ? { categoryId: String(categoryId) } : { isFeatured: true },
      take: 4,
      include: { category: true },
    });

    const parsed = recommendations.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
      aiPros: p.aiPros ? JSON.parse(p.aiPros) : [],
      aiCons: p.aiCons ? JSON.parse(p.aiCons) : [],
    }));

    res.status(200).json({ status: 'success', data: parsed });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
