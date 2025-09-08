'use client'
import React from 'react';
import cx from 'classnames';


type Props = {
state: 'checked' | 'unchecked' | 'indeterminate'
onChange: (next: boolean) => void
label: string
className?: string
}


export default function TriStateCheckbox({ state, onChange, label, className }: Props) {
    const ref = React.useRef<HTMLInputElement>(null)
    React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = state === 'indeterminate'
    }, [state])
    const ariaChecked = state === 'indeterminate' ? 'mixed' : state === 'checked'


    return (
        <label className={cx('inline-flex items-center gap-2 cursor-pointer select-none', className)} title={label}>
            <input
            ref={ref}
            type="checkbox"
            aria-label={label}
            aria-checked={ariaChecked as any}
            checked={state === 'checked'}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded border-gray-400 focus-ring"
            />
            <span className="text-sm text-gray-800" aria-hidden>{label}</span>
        </label>
    )
}