import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// Auth Middleware - Protect routes
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      // ✅ Added fallback - same as auth controller
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");

      // ✅ Fixed: decoded.userId instead of decoded.user_id
      req.user = await prisma.user.findUnique({
        where: { user_id: decoded.userId },
        select: {
          user_id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          wallet_balance: true,
          isBlocked: true,
          created_at: true,
        },
      });

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
        });
      }

      if (req.user.isBlocked) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been blocked. Please contact support.',
        });
      }

      next();
    } catch (error) {
      console.error('Auth error:', error);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed',
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token',
    });
  }
};

// Role Authorization Middleware
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`,
      });
    }

    next();
  };
};

// @desc    Get all rewards for a vendor with product details
// @route   GET /api/rewards
// @access  Private (Vendor)
export const getRewards = async (req, res) => {
  try {
    const vendorId = req.user.user_id;

    const rewards = await prisma.reward.findMany({
      where: {
        vendor_id: vendorId,
      },
      include: {
        product: {
          select: {
            product_id: true,
            name: true,
            address: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      count: rewards.length,
      data: rewards,
    });
  } catch (error) {
    console.error('Error fetching rewards:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rewards',
      error: error.message,
    });
  }
};

// @desc    Get single reward by ID
// @route   GET /api/rewards/:id
// @access  Private (Vendor)
export const getRewardById = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.user_id;

    const reward = await prisma.reward.findFirst({
      where: {
        reward_id: id,
        vendor_id: vendorId,
      },
      include: {
        product: {
          select: {
            product_id: true,
            name: true,
            address: true,
            upi_id: true,
          },
        },
      },
    });

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: 'Reward not found or unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      data: reward,
    });
  } catch (error) {
    console.error('Error fetching reward:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reward details',
      error: error.message,
    });
  }
};

// @desc    Create new reward
// @route   POST /api/rewards
// @access  Private (Vendor)
export const createReward = async (req, res) => {
  try {
    const vendorId = req.user.user_id;
    const { product_id, limit_amount, percentage } = req.body;

    // Validate required fields
    if (!product_id || !limit_amount || !percentage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product_id, limit_amount, and percentage',
      });
    }

    // Validate that product belongs to vendor
    const product = await prisma.product.findFirst({
      where: {
        product_id: product_id,
        user_id: vendorId,
      },
    });

    if (!product) {
      return res.status(403).json({
        success: false,
        message: 'Product not found or does not belong to you',
      });
    }

    // Check if reward already exists for this product
    const existingReward = await prisma.reward.findFirst({
      where: {
        product_id: product_id,
        vendor_id: vendorId,
      },
    });

    if (existingReward) {
      return res.status(400).json({
        success: false,
        message: 'Reward already exists for this product',
      });
    }

    // Validate percentage (0-100)
    if (percentage < 0 || percentage > 100) {
      return res.status(400).json({
        success: false,
        message: 'Percentage must be between 0 and 100',
      });
    }

    // Validate limit_amount
    if (limit_amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Limit amount must be greater than 0',
      });
    }

    const newReward = await prisma.reward.create({
      data: {
        product_id,
        vendor_id: vendorId,
        limit_amount: parseFloat(limit_amount),
        percentage: parseFloat(percentage),
      },
      include: {
        product: {
          select: {
            product_id: true,
            name: true,
            address: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Reward created successfully',
      data: newReward,
    });
  } catch (error) {
    console.error('Error creating reward:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create reward',
      error: error.message,
    });
  }
};

// @desc    Update reward
// @route   PUT /api/rewards/:id
// @access  Private (Vendor)
export const updateReward = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.user_id;
    const { limit_amount, percentage } = req.body;

    // Check if reward exists and belongs to vendor
    const existingReward = await prisma.reward.findFirst({
      where: {
        reward_id: id,
        vendor_id: vendorId,
      },
    });

    if (!existingReward) {
      return res.status(404).json({
        success: false,
        message: 'Reward not found or unauthorized',
      });
    }

    // Validate data if provided
    if (percentage !== undefined && (percentage < 0 || percentage > 100)) {
      return res.status(400).json({
        success: false,
        message: 'Percentage must be between 0 and 100',
      });
    }

    if (limit_amount !== undefined && limit_amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Limit amount must be greater than 0',
      });
    }

    const updateData = {};
    if (limit_amount !== undefined) updateData.limit_amount = parseFloat(limit_amount);
    if (percentage !== undefined) updateData.percentage = parseFloat(percentage);

    const updatedReward = await prisma.reward.update({
      where: {
        reward_id: id,
      },
      data: updateData,
      include: {
        product: {
          select: {
            product_id: true,
            name: true,
            address: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Reward updated successfully',
      data: updatedReward,
    });
  } catch (error) {
    console.error('Error updating reward:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update reward',
      error: error.message,
    });
  }
};

// @desc    Delete reward (with safeguard check)
// @route   DELETE /api/rewards/:id
// @access  Private (Vendor)
export const deleteReward = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.user_id;

    // Check if reward exists and belongs to vendor
    const existingReward = await prisma.reward.findFirst({
      where: {
        reward_id: id,
        vendor_id: vendorId,
      },
    });

    if (!existingReward) {
      return res.status(404).json({
        success: false,
        message: 'Reward not found or unauthorized',
      });
    }

    // Safeguard: Check if there are any transactions using this reward
    const relatedTransactions = await prisma.transaction.findMany({
      where: {
        product_id: existingReward.product_id,
      },
      take: 1,
    });

    if (relatedTransactions.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete reward with existing transactions. Consider updating instead.',
        safeguard: true,
      });
    }

    await prisma.reward.delete({
      where: {
        reward_id: id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Reward deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting reward:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete reward',
      error: error.message,
    });
  }
};

// @desc    Get vendor's products for reward creation dropdown
// @route   GET /api/rewards/products
// @access  Private (Vendor)
export const getVendorProducts = async (req, res) => {
  try {
    console.log('===== getVendorProducts called =====');
    console.log('User:', req.user);
    console.log('Vendor ID:', req.user?.user_id);
    
    const vendorId = req.user.user_id;

    // Get all products
    const products = await prisma.product.findMany({
      where: {
        user_id: vendorId,
      },
      select: {
        product_id: true,
        name: true,
        address: true,
      },
    });

    console.log('Found products:', products.length);
    console.log('Products:', products);

    // Get existing reward product IDs
    const rewardsWithProducts = await prisma.reward.findMany({
      where: {
        vendor_id: vendorId,
      },
      select: {
        product_id: true,
      },
    });

    console.log('Existing rewards:', rewardsWithProducts.length);

    const rewardProductIds = rewardsWithProducts.map((r) => r.product_id);

    // Filter out products that already have rewards
    const availableProducts = products.filter(
      (p) => !rewardProductIds.includes(p.product_id)
    );

    console.log('Available products (without rewards):', availableProducts.length);
    console.log('Available products:', availableProducts);

    res.status(200).json({
      success: true,
      data: availableProducts,
    });
  } catch (error) {
    console.error('Error fetching vendor products:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message,
    });
  }
};