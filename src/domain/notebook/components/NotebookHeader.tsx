import { Badge } from "@sixthshift/design-system/badge";
import { PageHeader } from "../../../components/Page";
import { waitingLabel } from "../notebook";

/** The page's title, and how many changes are waiting to be sent while there are any. */
export function NotebookHeader({ pending }: { pending: number }) {
  return (
    <PageHeader
      title="Notebook"
      actions={
        pending > 0 ? (
          <Badge intent="warning" data-testid="notebook-pending">
            {waitingLabel(pending)}
          </Badge>
        ) : undefined
      }
    />
  );
}
