"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { toast } from "sonner";

// Types definition
export interface RawMaterial {
  id: string;
  name: string;
  quantity: number;
  dailyUsage: number;
  unit: string;
  costPrice: number;
  reorderLevel: number;
  status: "in-stock" | "low-stock" | "out-of-stock";
}

export interface InventoryLog {
  id: string;
  materialId: string;
  materialName: string;
  type: "restock" | "usage" | "adjustment";
  quantity: number;
  date: string;
  user: string;
}

export interface Product {
  id: string;
  name: string;
  category: "banana_bread" | "cakes" | "pastries" | "drinks";
  price: number;
  image: string; // Emoji-based circular icons
  description: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  totalOrders: number;
  totalSpend: number;
}

export interface Order {
  id: string;
  customerName: string;
  phoneNumber: string;
  productOrdered: string;
  quantity: number;
  amount: number;
  orderDate: string;
  pickupDate: string;
  deliveryDate: string;
  source: "walk-in" | "whatsapp" | "phone" | "instagram" | "facebook" | "website";
  status: "pending" | "confirmed" | "baking" | "ready" | "delivered" | "cancelled";
}

export interface SaleInvoice {
  id: string;
  customerName: string;
  phoneNumber: string;
  date: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    total: number;
  }[];
  paymentMethod: "cash" | "transfer" | "pos";
  subtotal: number;
  tax: number;
  total: number;
  amountReceived: number;
  change: number;
  cashierName: string;
}

export interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: "owner" | "attendant" | "cashier";
  status: "active" | "suspended";
}

export interface SystemNotification {
  id: string;
  type: "low-stock" | "new-order" | "completed-order" | "payment-received";
  message: string;
  timestamp: string;
  read: boolean;
}

export interface BusinessSettings {
  businessName: string;
  address: string;
  phone: string;
  taxRate: number; // in %
  receiptPrefix: string;
}

export interface AnalyticsData {
  salesTrend: {
    "7d": { date: string; revenue: number; margin: number; target: number }[];
    "30d": { date: string; revenue: number; margin: number; target: number }[];
    "12m": { date: string; revenue: number; margin: number; target: number }[];
  };
  categorySales: { name: string; value: number; color: string }[];
  bestSellers: { name: string; salesCount: number; color: string }[];
  retentionCurve: { name: string; returningUsers: number; totalUsers: number }[];
  customerGrowthData: { name: string; newProfiles: number }[];
}

interface AppContextType {
  // Auth
  user: { name: string; email: string; role: "owner" | "attendant" | "cashier" } | null;
  login: (email: string, password?: string, role?: "owner" | "attendant" | "cashier") => Promise<any>;
  logout: () => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;

  // Inventory
  inventory: RawMaterial[];
  inventoryLogs: InventoryLog[];
  restockMaterial: (id: string, qty: number) => Promise<void>;
  adjustMaterial: (id: string, qty: number) => Promise<void>;
  addInventoryItem: (item: Omit<RawMaterial, "id" | "status">) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;

  // Products
  products: Product[];

  // Cart (POS)
  cart: CartItem[];
  cartCustomer: Customer | null;
  setCartCustomer: (customer: Customer | null) => void;
  addToCart: (product: Product, quantity?: number, notes?: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, "id" | "totalOrders" | "totalSpend">) => Promise<Customer>;
  updateCustomer: (id: string, customerData: Omit<Customer, "id" | "totalOrders" | "totalSpend">) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;

  // Orders
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "orderDate">) => Promise<void>;
  updateOrderStatus: (id: string, status: Order["status"]) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;

  // Sales
  sales: SaleInvoice[];
  completePOSCheckout: (paymentMethod: "cash" | "transfer" | "pos", amountReceived: number) => Promise<SaleInvoice | null>;

  // Staff
  staff: Staff[];
  addStaff: (member: Omit<Staff, "id">) => Promise<void>;
  updateStaff: (id: string, memberData: Omit<Staff, "id">) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  toggleStaffStatus: (id: string) => Promise<void>;

  // Notifications
  notifications: SystemNotification[];
  addNotification: (type: SystemNotification["type"], message: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;

  // Settings
  settings: BusinessSettings;
  updateSettings: (settings: BusinessSettings) => Promise<void>;

  // Analytics
  analytics: AnalyticsData | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: false,
      }
    }
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <AppProviderInner>
        {children}
      </AppProviderInner>
    </QueryClientProvider>
  );
};

const AppProviderInner: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  // Auth State
  const [user, setUser] = useState<AppContextType["user"]>(null);

  // Theme State
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  // POS Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartCustomer, setCartCustomer] = useState<Customer | null>(null);

  // Sync dark class on document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, [theme]);

  // Load user from token on startup
  useEffect(() => {
    const checkSession = async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) return;

      try {
        const res = await api.get("/auth/me");
        if (res.data.success) {
          setUser(res.data.user);
        } else {
          localStorage.removeItem("token");
        }
      } catch (err) {
        console.error("Session restoration failed", err);
      }
    };
    checkSession();
  }, []);

  // TanStack Queries (Active only when logged in)
  const { data: inventory = [] } = useQuery<RawMaterial[]>({
    queryKey: ["inventory"],
    queryFn: async () => {
      const res = await api.get("/inventory");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: inventoryLogs = [] } = useQuery<InventoryLog[]>({
    queryKey: ["inventory", "logs"],
    queryFn: async () => {
      const res = await api.get("/inventory/logs");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get("/products");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await api.get("/customers");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await api.get("/orders");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: sales = [] } = useQuery<SaleInvoice[]>({
    queryKey: ["sales"],
    queryFn: async () => {
      const res = await api.get("/sales");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: staff = [] } = useQuery<Staff[]>({
    queryKey: ["staff"],
    queryFn: async () => {
      const res = await api.get("/staff");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: notifications = [] } = useQuery<SystemNotification[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications");
      return res.data.data;
    },
    enabled: !!user,
  });

  const { data: settingsData } = useQuery<BusinessSettings>({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get("/settings");
      return res.data.data;
    },
    enabled: !!user,
  });

  const settings = settingsData || {
    businessName: "Tife Bakes",
    address: "12, KC Avenue, Mowe, Ogun State",
    phone: "07084243251",
    taxRate: 7.5,
    receiptPrefix: "TB-"
  };

  const { data: analytics = null } = useQuery<AnalyticsData | null>({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await api.get("/analytics");
      return res.data.data;
    },
    enabled: !!user,
  });

  // Auth Functions
  const login = async (
    email: string,
    password?: string,
    role?: "owner" | "attendant" | "cashier"
  ): Promise<any> => {
    try {
      const res = await api.post("/auth/login", {
        email,
        password: password || "password123",
        role,
      });

      const data = res.data;

      if (!data.success) {
        return null;
      }

      localStorage.setItem("token", data.token);
      setUser(data.user);
      toast.success("Login successful!");
      return data.user;
    } catch (err) {
      console.error("Login connection failed", err);
      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    clearCart();
    queryClient.clear();
    toast.success("Logged out successfully.");
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  // Inventory Mutations
  const restockMutation = useMutation({
    mutationFn: async ({ id, qty }: { id: string; qty: number }) => {
      const res = await api.post(`/inventory/${id}/restock`, { quantity: qty });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["inventory", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Material restocked successfully!");
    }
  });

  const restockMaterial = async (id: string, qty: number) => {
    try {
      await restockMutation.mutateAsync({ id, qty });
    } catch (err) { }
  };

  const adjustMutation = useMutation({
    mutationFn: async ({ id, qty }: { id: string; qty: number }) => {
      const res = await api.post(`/inventory/${id}/adjust`, { quantity: qty });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["inventory", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Inventory adjusted successfully!");
    }
  });

  const adjustMaterial = async (id: string, qty: number) => {
    try {
      await adjustMutation.mutateAsync({ id, qty });
    } catch (err) { }
  };

  const addInventoryMutation = useMutation({
    mutationFn: async (item: Omit<RawMaterial, "id" | "status">) => {
      const res = await api.post("/inventory", item);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["inventory", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Material added to inventory successfully!");
    }
  });

  const addInventoryItem = async (item: Omit<RawMaterial, "id" | "status">) => {
    try {
      await addInventoryMutation.mutateAsync(item);
    } catch (err) { }
  };

  const deleteInventoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/inventory/${id}`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast.success("Material deleted from inventory!");
    }
  });

  const deleteInventoryItem = async (id: string) => {
    try {
      await deleteInventoryMutation.mutateAsync(id);
    } catch (err) { }
  };

  // Cart Functions (Local POS State)
  const addToCart = (product: Product, quantity = 1, notes = "") => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.notes === notes);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.notes === notes
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, product, quantity, notes }];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => (item.id === cartItemId ? { ...item, quantity } : item)));
  };

  const clearCart = () => {
    setCart([]);
    setCartCustomer(null);
  };

  // Customers Mutations
  const addCustomerMutation = useMutation({
    mutationFn: async (customerData: Omit<Customer, "id" | "totalOrders" | "totalSpend">) => {
      const res = await api.post("/customers", customerData);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer profile created!");
    }
  });

  const addCustomer = async (customerData: Omit<Customer, "id" | "totalOrders" | "totalSpend">): Promise<Customer> => {
    return await addCustomerMutation.mutateAsync(customerData);
  };

  const updateCustomerMutation = useMutation({
    mutationFn: async ({ id, customerData }: { id: string; customerData: Omit<Customer, "id" | "totalOrders" | "totalSpend"> }) => {
      const res = await api.put(`/customers/${id}`, customerData);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer profile updated!");
    }
  });

  const updateCustomer = async (id: string, customerData: Omit<Customer, "id" | "totalOrders" | "totalSpend">) => {
    try {
      await updateCustomerMutation.mutateAsync({ id, customerData });
    } catch (err) { }
  };

  const deleteCustomerMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/customers/${id}`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer deleted!");
    }
  });

  const deleteCustomer = async (id: string) => {
    try {
      await deleteCustomerMutation.mutateAsync(id);
    } catch (err) { }
  };

  // Orders Mutations
  const addOrderMutation = useMutation({
    mutationFn: async (orderData: Omit<Order, "id" | "orderDate">) => {
      const res = await api.post("/orders", orderData);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Order placed successfully!");
    }
  });

  const addOrder = async (orderData: Omit<Order, "id" | "orderDate">) => {
    try {
      await addOrderMutation.mutateAsync(orderData);
    } catch (err) { }
  };

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Order["status"] }) => {
      const res = await api.patch(`/orders/${id}/status`, { status });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Order status updated!");
    }
  });

  const updateOrderStatus = async (id: string, status: Order["status"]) => {
    try {
      await updateOrderStatusMutation.mutateAsync({ id, status });
    } catch (err) { }
  };

  const deleteOrderMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/orders/${id}`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order deleted!");
    }
  });

  const deleteOrder = async (id: string) => {
    try {
      await deleteOrderMutation.mutateAsync(id);
    } catch (err) { }
  };

  // POS Checkout Flow Mutation
  const completePOSCheckoutMutation = useMutation({
    mutationFn: async ({ paymentMethod, amountReceived }: { paymentMethod: "cash" | "transfer" | "pos"; amountReceived: number }) => {
      const res = await api.post("/sales/checkout", {
        paymentMethod,
        amountReceived,
        customer: cartCustomer,
        items: cart,
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["inventory", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast.success("Checkout completed successfully!");
    }
  });

  const completePOSCheckout = async (
    paymentMethod: "cash" | "transfer" | "pos",
    amountReceived: number
  ): Promise<SaleInvoice | null> => {
    if (cart.length === 0) return null;

    try {
      const invoice = await completePOSCheckoutMutation.mutateAsync({ paymentMethod, amountReceived });
      clearCart();
      return invoice;
    } catch (err) {
      return null;
    }
  };

  // Staff Directory Mutations
  const addStaffMutation = useMutation({
    mutationFn: async (memberData: Omit<Staff, "id">) => {
      const res = await api.post("/staff", memberData);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success("Staff profile created!");
    }
  });

  const addStaff = async (memberData: Omit<Staff, "id">) => {
    try {
      await addStaffMutation.mutateAsync(memberData);
    } catch (err) { }
  };

  const updateStaffMutation = useMutation({
    mutationFn: async ({ id, memberData }: { id: string; memberData: Omit<Staff, "id"> }) => {
      const res = await api.put(`/staff/${id}`, memberData);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success("Staff details updated!");
    }
  });

  const updateStaff = async (id: string, memberData: Omit<Staff, "id">) => {
    try {
      await updateStaffMutation.mutateAsync({ id, memberData });
    } catch (err) { }
  };

  const deleteStaffMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/staff/${id}`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success("Staff member deleted!");
    }
  });

  const deleteStaff = async (id: string) => {
    try {
      await deleteStaffMutation.mutateAsync(id);
    } catch (err) { }
  };

  const toggleStaffStatusMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.patch(`/staff/${id}/status`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success("Staff status toggled successfully!");
    }
  });

  const toggleStaffStatus = async (id: string) => {
    try {
      await toggleStaffStatusMutation.mutateAsync(id);
    } catch (err) { }
  };

  // Notifications Mutations
  const addNotification = async (type: SystemNotification["type"], message: string) => {
    console.log("Local frontend notification trigger bypassed in DB sync:", type, message);
  };

  const markNotificationReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.patch(`/notifications/${id}/read`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const markNotificationRead = async (id: string) => {
    try {
      await markNotificationReadMutation.mutateAsync(id);
    } catch (err) { }
  };

  const clearAllNotificationsMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete("/notifications/clear-all");
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications cleared!");
    }
  });

  const clearAllNotifications = async () => {
    try {
      await clearAllNotificationsMutation.mutateAsync();
    } catch (err) { }
  };

  // Settings Mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (updated: BusinessSettings) => {
      const res = await api.put("/settings", updated);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings updated successfully!");
    }
  });

  const updateSettings = async (updated: BusinessSettings) => {
    try {
      await updateSettingsMutation.mutateAsync(updated);
    } catch (err) { }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        theme,
        toggleTheme,
        inventory,
        inventoryLogs,
        restockMaterial,
        adjustMaterial,
        addInventoryItem,
        deleteInventoryItem,
        products,
        cart,
        cartCustomer,
        setCartCustomer,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        orders,
        addOrder,
        updateOrderStatus,
        deleteOrder,
        sales,
        completePOSCheckout,
        staff,
        addStaff,
        updateStaff,
        deleteStaff,
        toggleStaffStatus,
        notifications,
        addNotification,
        markNotificationRead,
        clearAllNotifications,
        settings,
        updateSettings,
        analytics
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
