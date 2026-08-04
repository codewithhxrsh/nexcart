import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category, search, sort } = req.query;

    const where: any = {};
    if (category && category !== 'all') {
      where.category = { slug: String(category) };
    }
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
        { brand: { contains: String(search) } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { category: true },
      orderBy:
        sort === 'price-low'
          ? { price: 'asc' }
          : sort === 'price-high'
          ? { price: 'desc' }
          : sort === 'rating'
          ? { rating: 'desc' }
          : { isFeatured: 'desc' },
    });

    const parsedProducts = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
      aiPros: p.aiPros ? JSON.parse(p.aiPros) : [],
      aiCons: p.aiCons ? JSON.parse(p.aiCons) : [],
      specifications: p.specifications ? JSON.parse(p.specifications) : {},
    }));

    res.status(200).json({ status: 'success', data: parsedProducts });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, reviews: { include: { user: true } } },
    });

    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    const parsed = {
      ...product,
      images: JSON.parse(product.images),
      aiPros: product.aiPros ? JSON.parse(product.aiPros) : [],
      aiCons: product.aiCons ? JSON.parse(product.aiCons) : [],
      specifications: product.specifications ? JSON.parse(product.specifications) : {},
    };

    res.status(200).json({ status: 'success', data: parsed });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
    });
    res.status(200).json({ status: 'success', data: categories });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
