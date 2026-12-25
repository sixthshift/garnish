import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { toast } from "@sixthshift/design-system/overlay";
import { useEffect, useState } from "react";
import { deleteAisle, reorderAisles, updateAisle } from "../../../../../api/rpc/aisles";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { EditSheet } from "../../../../../components/ui/EditSheet";
import { Menu } from "../../../../../components/ui/Menu";
import { ReorderList } from "../../../../../components/ui/ReorderList";
import type { Aisle } from "../../../../../domain/recipes/reference";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import type { SavedValues } from "../../../../../lib/ui/editSheet";
import { NAME_FIELDS } from "../columns";
import { useSaved } from "../Saved";

export function AislesTab({ aisles }: { aisles: readonly Aisle[] }) {
  const mutate = useMutate();
  const saved = useSaved();
  const [order, setOrder] = useState<Aisle[]>(() => aisles.slice());
  useEffect(() => setOrder(aisles.slice()), [aisles]);
  const [editing, setEditing] = useState<Aisle | null>(null);
  const [deleting, setDeleting] = useState<Aisle | null>(null);
  const [busy, setBusy] = useState(false);

  const persistOrder = async (next: Aisle[]) => {
    const previous = order;
    setOrder(next);
    try {
      await mutate(() => reorderAisles({ data: { ids: next.map((aisle) => aisle.id) } }));
      saved();
    } catch (error) {
      setOrder(previous);
      toastError("Could not reorder aisles", error);
    }
  };

  const saveEdit = async (values: SavedValues) => {
    if (!editing) return;
    setBusy(true);
    try {
      const name = values.name as string;
      await mutate(() => updateAisle({ data: { id: editing.id, name } }));
      toast({ intent: "success", title: `${name} saved` });
      setEditing(null);
    } catch (error) {
      toastError("Could not save aisle", error);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await mutate(() => deleteAisle({ data: { id: deleting.id } }));
      toast({ intent: "success", title: `${deleting.name} deleted` });
      setDeleting(null);
    } catch (error) {
      toastError("Could not delete", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4" data-aisle-list>
      {order.length === 0 ? (
        <Muted as="p">No aisles yet.</Muted>
      ) : (
        <Card variant="elevated" size="sm">
          <ReorderList
            items={order}
            keyOf={(aisle) => aisle.id}
            itemName="aisle"
            onReorder={(next) => void persistOrder(next)}
            renderItem={(aisle) => (
              <div className="flex items-center justify-between gap-2 rounded-md px-3 py-2 hover:bg-bg-subtle">
                <span>{aisle.name}</span>
                <Menu label={`Actions for ${aisle.name}`} iconOnly className="shrink-0">
                  <Menu.Item onSelect={() => setEditing(aisle)}>Rename</Menu.Item>
                  <Menu.Separator />
                  <Menu.Item intent="danger" onSelect={() => setDeleting(aisle)}>
                    Delete
                  </Menu.Item>
                </Menu>
              </div>
            )}
          />
        </Card>
      )}
      {editing && (
        <EditSheet
          open
          title={`Rename ${editing.name}`}
          fields={NAME_FIELDS}
          item={editing}
          busy={busy}
          onCancel={() => !busy && setEditing(null)}
          onSave={(values) => void saveEdit(values)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          aria-label={`Delete ${deleting.name}`}
          confirmLabel="Delete"
          busy={busy}
          busyLabel="Deleting…"
          onCancel={() => !busy && setDeleting(null)}
          onConfirm={() => void confirmDelete()}
        >
          Ingredients in this aisle keep their place on the shopping list with no aisle.
        </ConfirmDialog>
      )}
    </div>
  );
}
