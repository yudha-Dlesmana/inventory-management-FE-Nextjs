const API_BASE_URL = "https://your-api-url.com"; // Replace with actual API URL

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: "super_admin" | "gudang";
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "gudang";
}

export interface LoginResponse {
  user: UserResponse;
  access_token: string;
}

export interface InventoryItem {
  id: number;
  warehouse: string;
  item_name: string;
  category: string;
  stock: number;
  min_stock: number | null;
  purchase_price: number;
  selling_price: number;
  total_value: number | null;
}

export interface InventoryCreate {
  item_name: string;
  category: string;
  stock: number;
  min_stock: number;
  purchase_price: number;
  selling_price: number;
}

export interface InventoryUpdate {
  item_name: string;
  category: string;
  stock: number;
  min_stock?: number | null;
  purchase_price: number;
  selling_price: number;
}

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
}

const getAuthHeader = (): string | undefined => {
  const token = localStorage.getItem("access_token");
  return token ? `Bearer ${token}` : undefined;
};

export const api = {
  async login(data: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const res = await fetch(`${API_BASE_URL}/v1/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async register(data: RegisterRequest): Promise<ApiResponse<UserResponse>> {
    const res = await fetch(`${API_BASE_URL}/v1/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getInventory(
    category?: string,
    stockBelowMin?: boolean
  ): Promise<ApiResponse<InventoryItem[]>> {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (stockBelowMin !== undefined)
      params.append("stock_below_min", String(stockBelowMin));

    const authHeader = getAuthHeader();
    const headers: HeadersInit = authHeader
      ? { Authorization: authHeader }
      : {};
    const res = await fetch(`${API_BASE_URL}/v1/inventories/?${params}`, {
      headers,
    });
    return res.json();
  },

  async getWarehouseInventory(
    category?: string,
    stockBelowMin?: boolean
  ): Promise<ApiResponse<InventoryItem[]>> {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (stockBelowMin !== undefined)
      params.append("stock_below_min", String(stockBelowMin));

    const authHeader = getAuthHeader();
    const headers: HeadersInit = authHeader
      ? { Authorization: authHeader }
      : {};
    const res = await fetch(
      `${API_BASE_URL}/v1/inventories/warehouse?${params}`,
      {
        headers,
      }
    );
    return res.json();
  },

  async createInventory(
    data: InventoryCreate
  ): Promise<ApiResponse<InventoryItem>> {
    const authHeader = getAuthHeader();
    const headers: HeadersInit = authHeader
      ? { "Content-Type": "application/json", Authorization: authHeader }
      : { "Content-Type": "application/json" };
    const res = await fetch(`${API_BASE_URL}/v1/inventories/`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateInventory(
    id: number,
    data: InventoryUpdate
  ): Promise<ApiResponse<InventoryItem>> {
    const authHeader = getAuthHeader();
    const headers: HeadersInit = authHeader
      ? { "Content-Type": "application/json", Authorization: authHeader }
      : { "Content-Type": "application/json" };
    const res = await fetch(`${API_BASE_URL}/v1/inventories/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteInventory(id: number): Promise<ApiResponse<boolean>> {
    const authHeader = getAuthHeader();
    const headers: HeadersInit = authHeader
      ? { Authorization: authHeader }
      : {};
    const res = await fetch(`${API_BASE_URL}/v1/inventories/${id}`, {
      method: "DELETE",
      headers,
    });
    return res.json();
  },
};
