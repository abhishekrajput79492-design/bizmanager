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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  DollarSign,
  Loader2,
  Package,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type Product,
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks/useQueries";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

const CATEGORY_COLORS: Record<string, string> = {
  Software: "bg-primary/10 text-primary border-primary/20",
  Productivity:
    "bg-[oklch(0.68_0.18_285)/0.1] text-[oklch(0.68_0.18_285)] border-[oklch(0.68_0.18_285)/0.2]",
  Services: "bg-success/10 text-success border-success/20",
  Hardware: "bg-warning/10 text-warning border-warning/20",
  Consulting: "bg-destructive/10 text-destructive border-destructive/20",
};

function getCategoryColor(category: string) {
  return (
    CATEGORY_COLORS[category] ??
    "bg-muted/40 text-muted-foreground border-border"
  );
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category: string;
}
const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  category: "",
};

function ProductModal({
  open,
  onClose,
  product,
}: { open: boolean; onClose: () => void; product: Product | null }) {
  const [form, setForm] = useState<ProductFormData>(
    product
      ? {
          name: product.name,
          description: product.description,
          price: String(product.price),
          category: product.category,
        }
      : EMPTY_FORM,
  );
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number.parseFloat(form.price);
    if (Number.isNaN(price) || price < 0) {
      toast.error("Enter a valid price");
      return;
    }
    try {
      if (product) {
        await updateMutation.mutateAsync({
          id: product.id,
          name: form.name,
          description: form.description,
          price,
          category: form.category,
        });
        toast.success("Product updated");
      } else {
        await createMutation.mutateAsync({
          name: form.name,
          description: form.description,
          price,
          category: form.category,
        });
        toast.success("Product created");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const update =
    (field: keyof ProductFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-card border-border/60 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {product ? "Edit Product" : "Add Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="prod-name">Product Name</Label>
            <Input
              id="prod-name"
              value={form.name}
              onChange={update("name")}
              placeholder="Starter CRM Bundle"
              required
              className="bg-background border-border/60"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prod-desc">Description</Label>
            <Textarea
              id="prod-desc"
              value={form.description}
              onChange={update("description")}
              placeholder="Describe the product…"
              className="bg-background border-border/60 resize-none"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="prod-price">Price ($/mo)</Label>
              <Input
                id="prod-price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={update("price")}
                placeholder="49"
                required
                className="bg-background border-border/60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prod-category">Category</Label>
              <Input
                id="prod-category"
                value={form.category}
                onChange={update("category")}
                placeholder="Software"
                required
                className="bg-background border-border/60"
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {product ? "Save Changes" : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const deleteMutation = useDeleteProduct();
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const openAdd = () => {
    setEditProduct(null);
    setModalOpen(true);
  };
  const openEdit = (p: Product) => {
    setEditProduct(p);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditProduct(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`${deleteTarget.name} deleted`);
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Products
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isLoading ? "Loading…" : `${products?.length ?? 0} products`}
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 self-start sm:self-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Grid */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.07 }}
      >
        {isLoading ? (
          ["sk-p-1", "sk-p-2", "sk-p-3", "sk-p-4"].map((k) => (
            <div
              key={k}
              className="bg-card border border-border/60 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-7 w-24" />
            </div>
          ))
        ) : (products ?? []).length === 0 ? (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <Package className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No products yet. Add your first product.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {(products ?? []).map((product) => (
              <motion.div
                key={String(product.id)}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-card border border-border/60 rounded-2xl p-5 flex flex-col gap-3 hover:border-primary/30 transition-colors duration-200"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <Badge
                    className={`text-[10px] px-2 py-0.5 border ${getCategoryColor(product.category)}`}
                  >
                    <Tag className="h-2.5 w-2.5 mr-1" />
                    {product.category}
                  </Badge>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 hover:bg-accent hover:text-primary"
                      onClick={() => openEdit(product)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteTarget(product)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Name */}
                <h3 className="font-display font-bold text-foreground leading-tight">
                  {product.name}
                </h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground line-clamp-3 flex-1 leading-relaxed">
                  {product.description}
                </p>

                {/* Price */}
                <div className="flex items-center gap-1.5 pt-1 border-t border-border/40">
                  <DollarSign className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono font-bold text-foreground">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-xs text-muted-foreground">/ month</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </motion.div>

      <ProductModal
        open={modalOpen}
        onClose={closeModal}
        product={editProduct}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <strong>{deleteTarget?.name}</strong>? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
