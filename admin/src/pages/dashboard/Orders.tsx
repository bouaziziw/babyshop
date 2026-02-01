import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAxiosPrivate } from "@/hooks/useAxiosPrivate";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Eye,
  Edit,
  Trash2,
  Package,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Plus,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Order {
  _id: string;
  orderId: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  items: Array<{
    productId?: string; // Server field
    name?: string; // Server field
    price: number; // Server field
    quantity: number;
    image?: string; // Server field
    product?: {
      // Frontend compatibility field
      _id: string;
      name: string;
      price: number;
      image: string;
    };
  }>;
  totalAmount: number;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<string>("desc");
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // Product search states
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showProductSearch, setShowProductSearch] = useState(false);

  const axiosPrivate = useAxiosPrivate();
  const { toast } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Add a small delay to demonstrate the skeleton loading state
      await new Promise((resolve) => setTimeout(resolve, 500));

      const response = await axiosPrivate.get("/orders/admin", {
        params: {
          page,
          perPage,
          sortOrder,
          status: statusFilter === "all" ? undefined : statusFilter,
          paymentStatus: paymentFilter === "all" ? undefined : paymentFilter,
          search: searchTerm.trim() || undefined,
        },
      });

      // Validate the response data
      const ordersData = response.data.orders || [];

      // Filter out any invalid orders and transform items for frontend compatibility
      const validOrders = ordersData
        .filter((order: Order) => {
          if (!order) {
            return false;
          }
          if (!order._id) {
            return false;
          }
          if (!order.user || !order.user._id) {
            return false;
          }
          return true;
        })
        .map((order: any) => ({
          ...order,
          items:
            order.items?.map((item: any) => {
              // Handle the actual server response structure
              // Server sends: { product: {_id, name, price, image}, quantity, price }
              const productData = item.product || {};

              return {
                // Server format fields for compatibility
                productId: productData._id || item.productId,
                name: productData.name || item.name,
                price: item.price || productData.price || 0,
                quantity: item.quantity || 1,
                image: productData.image || item.image,
                // Keep product object for frontend display
                product: {
                  _id: productData._id || item.productId || "",
                  name: productData.name || item.name || "Unknown Product",
                  price: productData.price || item.price || 0,
                  image: productData.image || item.image || "",
                },
              };
            }) || [],
        }));

      setOrders(validOrders);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load orders",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await axiosPrivate.get("/orders/admin", {
        params: {
          page,
          perPage,
          sortOrder,
          status: statusFilter === "all" ? undefined : statusFilter,
          paymentStatus: paymentFilter === "all" ? undefined : paymentFilter,
          search: searchTerm.trim() || undefined,
        },
      });

      // Validate the response data
      const ordersData = response.data.orders || [];

      // Filter out any invalid orders and transform items for frontend compatibility
      const validOrders = ordersData
        .filter((order: any, index: number) => {
          if (!order) {
            console.warn(`Order at index ${index} is null/undefined`);
            return false;
          }
          if (!order._id) {
            console.warn(`Order at index ${index} missing _id:`, order);
            return false;
          }
          if (!order.user || !order.user._id) {
            console.warn(`Order at index ${index} missing user data:`, order);
            return false;
          }
          return true;
        })
        .map((order: any) => ({
          ...order,
          items:
            order.items?.map((item: any) => {
              // Handle the actual server response structure
              // Server sends: { product: {_id, name, price, image}, quantity, price }
              const productData = item.product || {};

              return {
                // Server format fields for compatibility
                productId: productData._id || item.productId,
                name: productData.name || item.name,
                price: item.price || productData.price || 0,
                quantity: item.quantity || 1,
                image: productData.image || item.image,
                // Keep product object for frontend display
                product: {
                  _id: productData._id || item.productId || "",
                  name: productData.name || item.name || "Unknown Product",
                  price: productData.price || item.price || 0,
                  image: productData.image || item.image || "",
                },
              };
            }) || [],
        }));

      setOrders(validOrders);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
      toast({
        title: "Success",
        description: "Orders refreshed successfully",
      });
    } catch (error) {
      console.error("Failed to refresh orders:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to refresh orders",
      });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter, paymentFilter, sortOrder, searchTerm]);

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  // Handler functions for new features
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(1); // Reset to first page when searching
  };

  const handleSortOrderChange = (value: string) => {
    setSortOrder(value);
    setPage(1); // Reset to first page when changing sort order
  };

  const handleSelectOrder = (orderId: string, checked: boolean) => {
    if (checked) {
      setSelectedOrders((prev) => [...prev, orderId]);
    } else {
      setSelectedOrders((prev) => prev.filter((id) => id !== orderId));
    }
  };

  const handleSelectAllOrders = (checked: boolean) => {
    if (checked) {
      setSelectedOrders(orders.map((order) => order._id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleBulkDelete = () => {
    if (selectedOrders.length === 0) {
      toast({
        variant: "destructive",
        title: "No Selection",
        description: "Please select orders to delete",
      });
      return;
    }
    setIsBulkDeleteOpen(true);
  };

  const handleBulkDeleteConfirm = async () => {
    try {
      setDeleteLoading(true);

      // Delete orders in parallel
      await Promise.all(
        selectedOrders.map((orderId) =>
          axiosPrivate.delete(`/orders/${orderId}`)
        )
      );

      toast({
        title: "Success",
        description: `${selectedOrders.length} order(s) deleted successfully`,
      });

      setSelectedOrders([]);
      setIsBulkDeleteOpen(false);
      fetchOrders(); // Refetch orders
    } catch (error) {
      console.log("Failed to delete orders", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete selected orders",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  // Remove client-side filtering since we're using server-side filtering
  // Filter out any null/undefined orders and ensure all orders have required properties
  const displayOrders = orders.filter(
    (order) =>
      order &&
      order._id &&
      order.orderId &&
      order.user &&
      order.user._id &&
      order.items &&
      Array.isArray(order.items)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-purple-100 text-purple-800";
      case "shipped":
        return "bg-indigo-100 text-indigo-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "refunded":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleUpdateOrder = async (updatedOrder: Order) => {
    setIsUpdating(true);
    try {
      // Transform items to server format
      const serverItems = updatedOrder.items.map((item) => ({
        productId: item.productId || item.product?._id,
        name: item.name || item.product?.name,
        price: item.price || item.product?.price,
        quantity: item.quantity,
        image: item.image || item.product?.image,
      }));

      await axiosPrivate.put(`/orders/${updatedOrder._id}`, {
        status: updatedOrder.status,
        paymentStatus: updatedOrder.paymentStatus,
        totalAmount: updatedOrder.totalAmount,
        items: serverItems,
        shippingAddress: updatedOrder.shippingAddress,
      });

      toast({
        title: "Success",
        description: "Order updated successfully",
      });

      setIsEditOpen(false);
      setSelectedOrder(null);
      fetchOrders(); // Refresh the orders list
    } catch (error) {
      console.error("Failed to update order:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update order",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Search products for adding to orders
  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Use the products route instead of orders/search-products
      const response = await axiosPrivate.get(
        `/products?search=${encodeURIComponent(query)}&limit=10`
      );

      // Transform the products data to match our Product interface
      const products = response.data.products || response.data || [];
      const transformedProducts = products
        .filter((product: any) => product && product._id && product.name)
        .map((product: any) => ({
          _id: String(product._id),
          name: String(product.name || ""),
          price: Number(product.price) || 0,
          image: String(product.image || ""),
          category: String(product.category || "Uncategorized"),
        }));

      setSearchResults(transformedProducts);
    } catch (error) {
      console.error("Failed to search products:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to search products",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Add product to order
  const addProductToOrder = (product: Product) => {
    if (!selectedOrder) return;

    const newItem = {
      productId: String(product._id),
      name: String(product.name),
      price: Number(product.price) || 0,
      quantity: 1,
      image: String(product.image || ""),
      // Keep product object for frontend display compatibility
      product: {
        _id: String(product._id),
        name: String(product.name),
        price: Number(product.price) || 0,
        image: String(product.image || ""),
      },
    };

    const updatedOrder = {
      ...selectedOrder,
      items: [...selectedOrder.items, newItem],
    };

    // Recalculate total
    updatedOrder.totalAmount = calculateOrderTotal(updatedOrder.items);

    setSelectedOrder(updatedOrder);
    setShowProductSearch(false);
    setProductSearchTerm("");
    setSearchResults([]);
  };

  // Calculate order total from items
  const calculateOrderTotal = (items: Order["items"]) => {
    return items.reduce((total, item) => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || Number(item.product?.price) || 0;
      return total + quantity * price;
    }, 0);
  };

  // Update item quantity and recalculate totals
  const updateItemQuantity = (itemIndex: number, quantity: number) => {
    if (!selectedOrder) return;

    const newItems = [...selectedOrder.items];
    newItems[itemIndex] = {
      ...newItems[itemIndex],
      quantity: quantity,
    };

    const updatedOrder = {
      ...selectedOrder,
      items: newItems,
      totalAmount: calculateOrderTotal(newItems),
    };

    setSelectedOrder(updatedOrder);
  };

  // Remove item from order
  const removeItemFromOrder = (itemIndex: number) => {
    if (!selectedOrder) return;

    const newItems = selectedOrder.items.filter((_, i) => i !== itemIndex);
    const updatedOrder = {
      ...selectedOrder,
      items: newItems,
      totalAmount: calculateOrderTotal(newItems),
    };

    setSelectedOrder(updatedOrder);
  };

  const handleDeleteOrder = async (orderId: string) => {
    setDeleteLoading(true);
    try {
      await axiosPrivate.delete(`/orders/${orderId}`);

      toast({
        title: "Success",
        description: "Order deleted successfully",
      });

      setIsDeleteOpen(false);
      setSelectedOrder(null);
      fetchOrders(); // Refresh the orders list
    } catch (error) {
      console.error("Failed to delete order:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete order",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-6 w-12" />
          </div>
        </div>

        {/* Filters Skeleton */}
        <div className="bg-white p-4 rounded-lg shadow-sm border space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-9 w-48" />
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold w-12">
                  <Skeleton className="h-4 w-4" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-16" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-20" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-12" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-12" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-16" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-16" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-12" />
                </TableHead>
                <TableHead className="font-semibold">
                  <Skeleton className="h-4 w-16" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(perPage)].map((_, index) => (
                <TableRow key={index} className="hover:bg-gray-50">
                  <TableCell>
                    <Skeleton className="h-4 w-4" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Skeleton */}
        <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3 shadow-sm">
          <div className="flex items-center gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Orders Management
          </h1>
          <p className="text-gray-600 mt-2">
            View and manage all customer orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <div className="flex items-center gap-2">
            <Package className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-blue-600">{total}</span>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-4 rounded-lg shadow-sm border space-y-4"
      >
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-64"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortOrder} onValueChange={handleSortOrderChange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest First</SelectItem>
              <SelectItem value="asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>

          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bulk Actions */}
        {selectedOrders.length > 0 && (
          <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-700">
              <Package className="h-4 w-4" />
              <span className="text-sm font-medium">
                {selectedOrders.length} order(s) selected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrders([])}
                className="flex items-center gap-2"
              >
                Unselect All
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
                className="flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete Selected
              </Button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Bulk Delete Confirmation Modal */}
      <Dialog open={isBulkDeleteOpen} onOpenChange={setIsBulkDeleteOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Bulk Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedOrders.length} selected
              order(s)? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setIsBulkDeleteOpen(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleBulkDeleteConfirm}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting..." : "Delete Orders"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow-sm border overflow-hidden"
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold w-12">
                <Checkbox
                  checked={
                    displayOrders.length > 0 &&
                    selectedOrders.length === displayOrders.length
                  }
                  onCheckedChange={handleSelectAllOrders}
                  aria-label="Select all orders"
                />
              </TableHead>
              <TableHead className="font-semibold">Order ID</TableHead>
              <TableHead className="font-semibold">Customer</TableHead>
              <TableHead className="font-semibold">Items</TableHead>
              <TableHead className="font-semibold">Total</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Payment</TableHead>
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayOrders.length > 0 ? (
              displayOrders.map((order) => {
                // Additional safety check
                if (!order || !order._id) {
                  console.warn("Skipping invalid order:", order);
                  return null;
                }

                return (
                  <TableRow key={order._id} className="hover:bg-gray-50">
                    <TableCell>
                      <Checkbox
                        checked={selectedOrders.includes(order._id)}
                        onCheckedChange={(checked) =>
                          handleSelectOrder(order._id, checked as boolean)
                        }
                        aria-label={`Select order ${order.orderId || "N/A"}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {order.orderId || "N/A"}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {order.user?.name || "Unknown User"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.user?.email || "No email"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{order.items?.length || 0} items</TableCell>
                    <TableCell className="font-medium">
                      ${(order.totalAmount || 0).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "capitalize",
                          getStatusColor(order.status)
                        )}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "capitalize",
                          getPaymentStatusColor(order.paymentStatus)
                        )}
                      >
                        {order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsViewOpen(true);
                          }}
                          title="View order details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsEditOpen(true);
                          }}
                          title="Edit order"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsDeleteOpen(true);
                          }}
                          className="text-red-600 hover:text-red-700"
                          title="Delete order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12">
                  <div className="flex flex-col items-center gap-4">
                    <Package className="h-12 w-12 text-gray-400" />
                    <div>
                      <p className="text-lg font-medium text-gray-900">
                        No orders found
                      </p>
                      <p className="text-sm text-gray-500">
                        {searchTerm ||
                        statusFilter !== "all" ||
                        paymentFilter !== "all"
                          ? "Try adjusting your search or filters"
                          : "Orders will appear here when customers place them"}
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </motion.div>

      {/* Pagination Controls */}
      {total > perPage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-lg border border-gray-200 px-4 py-3 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <div className="text-sm text-gray-600">
              Showing{" "}
              <span className="font-medium">{(page - 1) * perPage + 1}</span> to{" "}
              <span className="font-medium">
                {Math.min(page * perPage, total)}
              </span>{" "}
              of <span className="font-medium">{total}</span> orders
            </div>
            <div className="text-sm text-gray-600">
              Page <span className="font-medium">{page}</span> of{" "}
              <span className="font-medium">{totalPages}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={page === 1}
              className="disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={page >= totalPages}
              className="disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* Simple message for single page */}
      {total > 0 && total <= perPage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-gray-600 bg-white rounded-lg border border-gray-200 px-4 py-3"
        >
          Showing all <span className="font-medium">{total}</span> orders
        </motion.div>
      )}

      {/* View Order Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              View complete order information
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    Order ID
                  </Label>
                  <p className="text-lg font-semibold">
                    {selectedOrder.orderId}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    Order Date
                  </Label>
                  <p>
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-600">
                  Customer Information
                </Label>
                <div className="mt-2 p-3 bg-gray-50 rounded-md">
                  <p className="font-medium">{selectedOrder.user.name}</p>
                  <p className="text-sm text-gray-600">
                    {selectedOrder.user.email}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-600">
                  Shipping Address
                </Label>
                <div className="mt-2 p-3 bg-gray-50 rounded-md">
                  <p>{selectedOrder.shippingAddress.street}</p>
                  <p>
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.state}{" "}
                    {selectedOrder.shippingAddress.zipCode}
                  </p>
                  <p>{selectedOrder.shippingAddress.country}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-600">
                  Order Items
                </Label>
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              item.product?.image ||
                              item.image ||
                              "/placeholder-image.jpg"
                            }
                            alt={item.product?.name || item.name || "Product"}
                            className="w-12 h-12 object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.src = "/placeholder-image.jpg";
                            }}
                          />
                          <div>
                            <p className="font-medium">
                              {item.product?.name ||
                                item.name ||
                                "Unknown Product"}
                            </p>
                            <p className="text-sm text-gray-600">
                              Qty: {item.quantity || 1}
                            </p>
                          </div>
                        </div>
                        <p className="font-medium">
                          ${(item.product?.price || item.price || 0).toFixed(2)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No items in this order</p>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <span className="text-lg font-semibold">Total Amount:</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${selectedOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Order #{selectedOrder?.orderId}</DialogTitle>
            <DialogDescription>
              Update order details, status, payment, and items information
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Status and Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Order Status</Label>
                  <Select
                    value={selectedOrder.status}
                    onValueChange={(value) =>
                      setSelectedOrder({
                        ...selectedOrder,
                        status: value as Order["status"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="paymentStatus">Payment Status</Label>
                  <Select
                    value={selectedOrder.paymentStatus}
                    onValueChange={(value) =>
                      setSelectedOrder({
                        ...selectedOrder,
                        paymentStatus: value as Order["paymentStatus"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Total Amount */}
              <div>
                <Label htmlFor="totalAmount">Total Amount ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={selectedOrder.totalAmount}
                  onChange={(e) =>
                    setSelectedOrder({
                      ...selectedOrder,
                      totalAmount: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="mt-1"
                />
              </div>

              {/* Shipping Address */}
              <div>
                <Label className="text-lg font-semibold">
                  Shipping Address
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label htmlFor="street">Street</Label>
                    <Input
                      value={selectedOrder.shippingAddress.street}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          shippingAddress: {
                            ...selectedOrder.shippingAddress,
                            street: e.target.value,
                          },
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      value={selectedOrder.shippingAddress.city}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          shippingAddress: {
                            ...selectedOrder.shippingAddress,
                            city: e.target.value,
                          },
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      value={selectedOrder.shippingAddress.state}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          shippingAddress: {
                            ...selectedOrder.shippingAddress,
                            state: e.target.value,
                          },
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode">Zip Code</Label>
                    <Input
                      value={selectedOrder.shippingAddress.zipCode}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          shippingAddress: {
                            ...selectedOrder.shippingAddress,
                            zipCode: e.target.value,
                          },
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      value={selectedOrder.shippingAddress.country}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          shippingAddress: {
                            ...selectedOrder.shippingAddress,
                            country: e.target.value,
                          },
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-lg font-semibold">Order Items</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowProductSearch(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </div>

                {/* Product Search Modal */}
                {showProductSearch && (
                  <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                    <div className="flex items-center gap-2 mb-3">
                      <Input
                        placeholder="Search products to add..."
                        value={String(productSearchTerm || "")}
                        onChange={(e) => {
                          const value = String(e.target.value || "");
                          setProductSearchTerm(value);
                          searchProducts(value);
                        }}
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowProductSearch(false);
                          setProductSearchTerm("");
                          setSearchResults([]);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>

                    {isSearching && (
                      <p className="text-sm text-gray-500">Searching...</p>
                    )}

                    {searchResults.length > 0 && (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {searchResults.map((product) => (
                          <div
                            key={product._id}
                            className="flex items-center justify-between p-2 border rounded bg-white cursor-pointer hover:bg-gray-50"
                            onClick={() => addProductToOrder(product)}
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={String(
                                  product.image || "/placeholder-image.jpg"
                                )}
                                alt={String(product.name || "")}
                                className="w-10 h-10 object-cover rounded"
                              />
                              <div>
                                <p className="font-medium">
                                  {String(product.name || "")}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {String(product.category || "")}
                                </p>
                              </div>
                            </div>
                            <p className="font-medium">
                              ${(Number(product.price) || 0).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Item #{index + 1}</h4>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeItemFromOrder(index)}
                        >
                          <Minus className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div>
                          <Label>Product Name</Label>
                          <Input
                            value={item.product?.name || item.name || ""}
                            readOnly
                            className="mt-1 bg-gray-50"
                            title="Product name cannot be edited from orders"
                          />
                        </div>
                        <div>
                          <Label>Unit Price ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={
                              Number(item.product?.price || item.price) || 0
                            }
                            readOnly
                            className="mt-1 bg-gray-50"
                            title="Product price can only be edited from Products page"
                          />
                        </div>
                        <div>
                          <Label>Quantity</Label>
                          <Input
                            type="number"
                            min="1"
                            value={Number(item.quantity) || 1}
                            onChange={(e) =>
                              updateItemQuantity(
                                index,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Total Price ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={(
                              (Number(item.quantity) || 1) *
                              (Number(item.product?.price || item.price) || 0)
                            ).toFixed(2)}
                            readOnly
                            className="mt-1 bg-gray-50"
                            title="Total price is automatically calculated"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Amount - Auto-calculated */}
              <div>
                <Label htmlFor="totalAmount">Total Amount ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={(Number(selectedOrder.totalAmount) || 0).toFixed(2)}
                  readOnly
                  className="mt-1 bg-gray-50 font-semibold text-lg"
                  title="Total amount is automatically calculated from items"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Total is automatically calculated based on item quantities and
                  prices
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setIsEditOpen(false)}
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleUpdateOrder(selectedOrder)}
                  disabled={isUpdating}
                >
                  {isUpdating ? "Updating..." : "Update Order"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Order Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete order{" "}
              <span className="font-semibold">{selectedOrder?.orderId}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                selectedOrder && handleDeleteOrder(selectedOrder._id)
              }
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting..." : "Delete Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
