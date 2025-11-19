export const API_BASE = "http://localhost:5000/api/vendor";

export async function fetchVendors() {
  const res = await fetch(API_BASE, { cache: "no-store" });
  return res.json();
}

export async function fetchVendor(id: string) {
  const res = await fetch(`${API_BASE}/${id}`, { cache: "no-store" });
  return res.json();
}
