export const API_BASE = "https://kanza-reward.onrender.com/api/vendor";

export interface Vendor {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  address?: string | null;
  role?: string;
  wallet_balance?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  vendors?: T[];
  vendor?: T;
  count?: number;
}

// GET all vendors
export async function fetchVendors(): Promise<ApiResponse<Vendor>> {
  try {
    const res = await fetch(API_BASE, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Failed to fetch vendors: ${res.statusText}`);
    }
    return await res.json();
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch vendors",
    };
  }
}

// GET single vendor
export async function fetchVendor(id: string): Promise<ApiResponse<Vendor>> {
  try {
    if (!id) {
      return {
        success: false,
        error: "Vendor ID is required",
      };
    }

    const res = await fetch(`${API_BASE}/${id}`, { cache: "no-store" });
    const data = await res.json();
    
    if (!res.ok) {
      return {
        success: false,
        error: data.error || `Failed to fetch vendor: ${res.statusText}`,
      };
    }
    
    return data;
  } catch (error) {
    console.error("Error fetching vendor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch vendor",
    };
  }
}

// CREATE vendor
export async function createVendor(
  vendorData: {
    name: string;
    email: string;
    phone: string;
    password: string;
    address?: string;
  }
): Promise<ApiResponse<Vendor>> {
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendorData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to create vendor: ${res.statusText}`);
    }
    return data;
  } catch (error) {
    console.error("Error creating vendor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create vendor",
    };
  }
}

// UPDATE vendor
export async function updateVendor(
  vendorId: string,
  vendorData: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
  }
): Promise<ApiResponse<Vendor>> {
  try {
    const res = await fetch(`${API_BASE}/${vendorId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendorData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to update vendor: ${res.statusText}`);
    }
    return data;
  } catch (error) {
    console.error("Error updating vendor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update vendor",
    };
  }
}

// DELETE vendor
export async function deleteVendor(vendorId: string): Promise<ApiResponse<void>> {
  try {
    const res = await fetch(`${API_BASE}/${vendorId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to delete vendor: ${res.statusText}`);
    }
    return data;
  } catch (error) {
    console.error("Error deleting vendor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete vendor",
    };
  }
}
