import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

export default function EmptyState({ icon: Icon, title, description, children }) {
  return (
    <Empty className="border border-dashed border-border bg-card py-12">
      <EmptyHeader>
        <EmptyMedia className="size-14 rounded-2xl bg-ice text-teal-dark">
          <Icon className="size-7" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-semibold">{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
