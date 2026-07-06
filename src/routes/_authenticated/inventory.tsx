import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { inventoryItemsQuery } from "@/lib/queries";
import { createInventoryItem, adjustInventoryQuantity } from "@/lib/api.functions";
import { toast } from "sonner";
import { Plus, AlertCircle, Minus } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({ meta: [{ title: "Inventory — MediTrust" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(inventoryItemsQuery),
  component: InventoryPage,
});

const CATEGORIES = ["consumable","equipment","reagent","drug","other"] as const;

function InventoryPage() {
  const { data: items } = useSuspenseQuery(inventoryItemsQuery);
  const [filter, setFilter] = useState("");
  const low = items.filter(i => i.quantity <= i.reorder_level).length;
  const filtered = items.filter(i =>
    !filter || i.name.toLowerCase().includes(filter.toLowerCase()) || i.sku.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Inventory"
        description={`${items.length} SKUs · ${low} below reorder level`}
        actions={<NewItem />}
      />
      <div className="mb-3">
        <Input placeholder="Search by name or SKU…" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-sm" />
      </div>
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Item</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-left">Qty</th>
              <th className="px-4 py-3 text-left">Reorder</th>
              <th className="px-4 py-3 text-left">Unit cost</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 && <tr><td colSpan={9} className="p-8 text-center text-sm text-muted-foreground">No items</td></tr>}
            {filtered.map(i => <InventoryRow key={i.id} i={i} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Item = { id: string; name: string; sku: string; category: string; unit: string; quantity: number; reorder_level: number; unit_cost: number | string; location: string | null };
function InventoryRow({ i }: { i: Item }) {
  const qc = useQueryClient();
  const adjust = useServerFn(adjustInventoryQuantity);
  const mut = useMutation({
    mutationFn: adjust,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["inventory_items"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const low = i.quantity <= i.reorder_level;
  return (
    <tr className="hover:bg-muted/40">
      <td className="px-4 py-3 font-medium">{i.name}</td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{i.sku}</td>
      <td className="px-4 py-3 capitalize"><Badge variant="outline">{i.category}</Badge></td>
      <td className="px-4 py-3 text-muted-foreground">{i.location ?? "—"}</td>
      <td className="px-4 py-3 tabular-nums font-semibold">{i.quantity} <span className="text-xs font-normal text-muted-foreground">{i.unit}</span></td>
      <td className="px-4 py-3 tabular-nums text-muted-foreground">{i.reorder_level}</td>
      <td className="px-4 py-3 tabular-nums text-muted-foreground">${Number(i.unit_cost).toFixed(2)}</td>
      <td className="px-4 py-3">
        {low
          ? <Badge variant="destructive"><AlertCircle className="mr-1 h-3 w-3" />Reorder</Badge>
          : <Badge variant="secondary">OK</Badge>}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="inline-flex items-center gap-1">
          <Button size="icon" variant="outline" className="h-7 w-7" disabled={mut.isPending || i.quantity === 0} onClick={() => mut.mutate({ data: { id: i.id, delta: -1 } })}><Minus className="h-3 w-3" /></Button>
          <Button size="icon" variant="outline" className="h-7 w-7" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: i.id, delta: +1 } })}><Plus className="h-3 w-3" /></Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: i.id, delta: +10 } })}>+10</Button>
        </div>
      </td>
    </tr>
  );
}

function NewItem() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "", sku: "", category: "consumable" as (typeof CATEGORIES)[number],
    unit: "ea", quantity: 0, reorder_level: 0, unit_cost: 0, location: "",
  });
  const qc = useQueryClient();
  const create = useServerFn(createInventoryItem);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory_items"] });
      toast.success("Item added"); setOpen(false);
      setForm({ name: "", sku: "", category: "consumable", unit: "ea", quantity: 0, reorder_level: 0, unit_cost: 0, location: "" });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 h-4 w-4" />New item</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add inventory item</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as (typeof CATEGORIES)[number] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Unit</Label><Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
            <div><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Quantity</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value || "0") })} /></div>
            <div><Label>Reorder level</Label><Input type="number" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: parseInt(e.target.value || "0") })} /></div>
            <div><Label>Unit cost</Label><Input type="number" step="0.01" value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: parseFloat(e.target.value || "0") })} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button disabled={!form.name || !form.sku || mut.isPending} onClick={() => mut.mutate({ data: { ...form, location: form.location || undefined } })}>Add item</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
