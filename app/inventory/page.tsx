'use client'

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api, InventoryItem, InventoryCreate, InventoryUpdate } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Search,
  AlertTriangle,
  Boxes,
  DollarSign,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DeleteDialog } from "@/components/DeleteDialog";
import { InventoryFormDialog } from "@/components/UpdateDialog";

export default function Inventory() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useRouter();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InventoryCreate>({
    item_name: "",
    category: "",
    stock: 0,
    min_stock: 0,
    purchase_price: 0,
    selling_price: 0,
  });

  const isGudang = user?.role === "gudang";

  useEffect(() => {
    if (!isAuthenticated) {
      navigate.push("/login");
      return;
    }
    fetchInventory();
  }, [isAuthenticated, navigate]);

  const fetchInventory = async () => {
    setIsLoading(true);
    try {
      const response = isGudang ? await api.getWarehouseInventory() : await api.getInventory();
      if (response.data) {
        setInventory(response.data);
      }
    } catch {
      toast("gagal",{ description: "Gagal memuat data inventaris"});
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate.push("/login");
  };

  const openCreateForm = () => {
    setEditingItem(null);
    setFormData({
      item_name: "",
      category: "",
      stock: 0,
      min_stock: 0,
      purchase_price: 0,
      selling_price: 0,
    });
    setIsFormOpen(true);
  };

  const openEditForm = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      item_name: item.item_name,
      category: item.category,
      stock: item.stock,
      min_stock: item.min_stock || 0,
      purchase_price: item.purchase_price,
      selling_price: item.selling_price,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingItem) {
        const updateData: InventoryUpdate = {
          item_name: formData.item_name,
          category: formData.category,
          stock: formData.stock,
          min_stock: formData.min_stock,
          purchase_price: formData.purchase_price,
          selling_price: formData.selling_price,
        };
        await api.updateInventory(editingItem.id, updateData);
       
      } else {
        await api.createInventory(formData);
        
      }
      setIsFormOpen(false);
      fetchInventory();
    } catch {
      
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await api.deleteInventory(deletingId);
      if (res.data){
        setIsDeleteOpen(false);
        setDeletingId(null);
        fetchInventory();
      } else {
        toast.warning("delete", { description: res.message || "Gagal menghapus item", position: "top-center"})
      }
    } catch {
      toast("delete",{  description: "Gagal menghapus item",});
    }
  };

  const filteredInventory = inventory.filter((item) => {
    const matchCategory = item.category.toLowerCase().includes(searchTerm.toLowerCase())
    const isLowStock = item.min_stock && item.stock < item.min_stock
    if(showLowStockOnly){
      return matchCategory && isLowStock
    }
    return matchCategory
  });

  const totalItems = inventory.length;
  const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
  const totalValue = inventory.reduce((sum, item) => sum + (item.total_value || item.stock * item.selling_price), 0);
  const lowStockItems = inventory.filter((item) => item.min_stock && item.stock < item.min_stock).length;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-sidebar text-sidebar-foreground p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-sidebar-primary rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="font-bold text-lg">Inventory</span>
        </div>

        <nav className="flex-1">
          <div className="px-3 py-2 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground flex items-center gap-3">
            <Boxes className="w-5 h-5" />
            <span>Inventaris</span>
          </div>
        </nav>

        <div className="border-t border-sidebar-border pt-4 mt-4">
          <div className="mb-4">
            <p className="text-sm text-sidebar-foreground/70">Login sebagai</p>
            <p className="font-medium truncate">{user?.name}</p>
            <Badge className="mt-1 bg-sidebar-primary text-sidebar-primary-foreground">
              {user?.role === "super_admin" ? "Super Admin" : "Gudang"}
            </Badge>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Manajemen Inventaris</h1>
              <p className="text-muted-foreground">
                {isGudang ? "Kelola data inventaris gudang Anda" : "Lihat data inventaris seluruh gudang"}
              </p>
            </div>
            {isGudang && (
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={openCreateForm}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Item
              </Button>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Item</CardTitle>
                <Package className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalItems}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Stok</CardTitle>
                <Boxes className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalStock.toLocaleString()}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Nilai Total</CardTitle>
                <DollarSign className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Stok Rendah</CardTitle>
                <AlertTriangle className="w-4 h-4 text-warning" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning">{lowStockItems}</div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari kategori..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  variant={showLowStockOnly ? "default" : "outline"}
                  onClick={() => setShowLowStockOnly((prev) => !prev)}
                >
                  {showLowStockOnly ? "Tampilkan Semua Barang" : "Tampilkan Barang Stok Rendah"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Item</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-right">Stok</TableHead>
                    <TableHead className="text-right">Min. Stok</TableHead>
                    <TableHead className="text-right">Harga Beli</TableHead>
                    <TableHead className="text-right">Harga Jual</TableHead>
                    {isGudang && <TableHead className="text-right">Aksi</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={isGudang ? 7 : 6} className="text-center py-8 text-muted-foreground">
                        Memuat data...
                      </TableCell>
                    </TableRow>
                  ) : filteredInventory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isGudang ? 7 : 6} className="text-center py-8 text-muted-foreground">
                        Tidak ada data inventaris
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInventory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.item_name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{item.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={item.min_stock && item.stock < item.min_stock ? "text-destructive font-medium" : ""}>
                            {item.stock.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">{item.min_stock?.toLocaleString() || "-"}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.purchase_price)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.selling_price)}</TableCell>
                        {isGudang && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openEditForm(item)}>
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  setDeletingId(item.id);
                                  setIsDeleteOpen(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Form Dialog */}
      <InventoryFormDialog 
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        formData={formData}
        setFormData={setFormData}
        editingItem={editingItem}
        onSubmit={handleSubmit}
         />

      {/* Delete Confirmation */}
      <DeleteDialog 
        open= {isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDelete={handleDelete} 
        />
    </div>
  );
}
