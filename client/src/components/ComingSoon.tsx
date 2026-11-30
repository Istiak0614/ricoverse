// client/src/components/ComingSoon.tsx
// Placeholder for pages whose module isn't built yet, so navigation never dead-ends.
//   <ComingSoon title="Orders" module="WEB-7" />
import { Hourglass } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';

interface ComingSoonProps {
  title: string;
  module: string;
  description?: string;
}

export function ComingSoon({ title, module, description }: ComingSoonProps) {
  return (
    <div className="border border-line bg-paper">
      <EmptyState
        icon={<Hourglass />}
        title={title}
        description={description ?? `This page is being built in ${module}.`}
      />
    </div>
  );
}
