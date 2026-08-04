import { Response } from 'express';
import Stripe from 'stripe';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key_for_development', {
  apiVersion: '2024-04-10',
});

export const createCheckoutSession = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const { items, shippingAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Cart items required' });
    }

    const orderNumber = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;

      const price = product.discountPrice || product.price;
      totalAmount += price * item.quantity;

      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price,
      });
    }

    // Create Order in Database
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: req.user.id,
        totalAmount,
        status: 'PROCESSING',
        paymentStatus: 'PAID', // Simulated instant confirmation for portfolio showcase
        shippingAddress: JSON.stringify(shippingAddress || { address: '123 Tech Way, Silicon Valley' }),
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: {
        order,
        checkoutUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/orders/success?orderId=${order.id}`,
      },
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const parsedOrders = orders.map((o) => ({
      ...o,
      shippingAddress: JSON.parse(o.shippingAddress),
      items: o.items.map((i) => ({
        ...i,
        product: {
          ...i.product,
          images: JSON.parse(i.product.images),
        },
      })),
    }));

    res.status(200).json({ status: 'success', data: parsedOrders });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const parsed = {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      items: order.items.map((i) => ({
        ...i,
        product: {
          ...i.product,
          images: JSON.parse(i.product.images),
        },
      })),
    };

    res.status(200).json({ status: 'success', data: parsed });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
