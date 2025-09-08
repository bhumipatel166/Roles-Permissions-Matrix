'use client'
import * as Tooltip from '@radix-ui/react-tooltip'


export default function RTooltip({ content, children }: { content: string; children: React.ReactNode }) {
    return (
        <Tooltip.Provider>
            <Tooltip.Root>
                <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
                <Tooltip.Portal>
                <Tooltip.Content className="rounded-xl bg-gray-900 text-white text-xs px-2 py-1 shadow-lg" sideOffset={6}>
                    {content}
                <Tooltip.Arrow className="fill-gray-900" />
                </Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    )
}