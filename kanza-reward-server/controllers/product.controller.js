import { PrismaClient } from "../generated/prisma/index.js";
const prisma = new PrismaClient();

/** Haversine distance in KM */
function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = d => (Number(d) * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/** GET /api/products */
export const listProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { created_at: "desc" },
      include: {
        vendor: { select: { user_id: true, name: true, role: true } },
      },
    });
    res.json(products);
  } catch (err) {
    console.error("listProducts:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

/** GET /api/products/:id */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { product_id: id },
      include: {
        vendor: { select: { user_id: true, name: true, role: true } },
      },
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    console.error("getProductById:", err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

/** GET /api/products/nearby?lat=..&lng=..&radiusKm=.. */
export const getNearbyProducts = async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radiusKm = req.query.radiusKm ? parseFloat(req.query.radiusKm) : 5;

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      Number.isNaN(radiusKm) ||
      radiusKm <= 0
    ) {
      return res
        .status(400)
        .json({ error: "Provide valid lat, lng and radiusKm (>0)" });
    }

    // Quick bounding box to cut down scan
    const latDelta = radiusKm / 111; // ~111 km per degree
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    const candidates = await prisma.product.findMany({
      where: {
        location_lat: { not: null, gte: (lat - latDelta).toFixed(6), lte: (lat + latDelta).toFixed(6) },
        location_lng: { not: null, gte: (lng - lngDelta).toFixed(6), lte: (lng + lngDelta).toFixed(6) },
      },
      include: {
        vendor: { select: { user_id: true, name: true } },
      },
    });

    const withDistance = candidates
      .map(p => {
        const d = haversineKm(
          Number(p.location_lat),
          Number(p.location_lng),
          lat,
          lng
        );
        return { ...p, distance_km: Number(d.toFixed(3)) };
      })
      .filter(p => p.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    res.json(withDistance);
  } catch (err) {
    console.error("getNearbyProducts:", err);
    res.status(500).json({ error: "Failed to fetch nearby products" });
  }
};

/** POST /api/products */
export const createProduct = async (req, res) => {
  try {
    const {
      user_id,      // vendor id
      name,
      address,
      upi_id,
      qr_code,      // image URL or storage key
      location_lat, // optional
      location_lng, // optional
    } = req.body;

    if (!user_id || !name) {
      return res.status(400).json({ error: "user_id and name are required" });
    }

    // Ensure the user exists and is a vendor
    const vendor = await prisma.user.findUnique({ where: { user_id } });
    if (!vendor) return res.status(404).json({ error: "Vendor not found" });
    if (vendor.role !== "vendor")
      return res.status(403).json({ error: "Only vendors can create products" });

    const data = {
      user_id,
      name,
      address: address ?? null,
      upi_id: upi_id ?? null,
      qr_code: qr_code ?? null,
      location_lat:
        location_lat === undefined || location_lat === null
          ? null
          : String(location_lat),
      location_lng:
        location_lng === undefined || location_lng === null
          ? null
          : String(location_lng),
    };

    const created = await prisma.product.create({ data });
    res.status(201).json(created);
  } catch (err) {
    console.error("createProduct:", err);
    res.status(500).json({ error: "Failed to create product" });
  }
};

/** PUT /api/products/:id */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      address,
      upi_id,
      qr_code,
      location_lat,
      location_lng,
      user_id, // optional: to reassign product vendor
    } = req.body;

    // if reassigning vendor, verify it's a vendor
    if (user_id) {
      const vendor = await prisma.user.findUnique({ where: { user_id } });
      if (!vendor) return res.status(404).json({ error: "Vendor not found" });
      if (vendor.role !== "vendor")
        return res.status(403).json({ error: "New owner must be a vendor" });
    }

    const updated = await prisma.product.update({
      where: { product_id: id },
      data: {
        ...(name !== undefined && { name }),
        ...(address !== undefined && { address }),
        ...(upi_id !== undefined && { upi_id }),
        ...(qr_code !== undefined && { qr_code }),
        ...(location_lat !== undefined && {
          location_lat:
            location_lat === null ? null : String(location_lat),
        }),
        ...(location_lng !== undefined && {
          location_lng:
            location_lng === null ? null : String(location_lng),
        }),
        ...(user_id !== undefined && { user_id }),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("updateProduct:", err);
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(500).json({ error: "Failed to update product" });
  }
};

/** DELETE /api/products/:id */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { product_id: id } });
    res.status(204).send();
  } catch (err) {
    console.error("deleteProduct:", err);
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(500).json({ error: "Failed to delete product" });
  }
};
