import { GripVertical } from 'lucide-react';

export function DragGrip() {
  return (
    <span
      data-drag-handle=""
      aria-hidden="true"
      className="shrink-0 p-2 -m-2 cursor-grab text-muted-foreground hover:text-foreground"
    >
      <GripVertical size={18} />
    </span>
  );
}
