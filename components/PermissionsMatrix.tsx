'use client'
import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Assignments, Permission, Role } from '@/lib/types'
import { jget, jpatch } from '@/lib/client'
import TriStateCheckbox from './TriStateCheckbox'
import { useToast } from './ToastProvider'
import cx from 'classnames'

function useData() {
    const rolesQ = useQuery<Role[]>({ queryKey: ['roles'], queryFn: () => jget('/api/roles') })
    const permsQ = useQuery<Permission[]>({ queryKey: ['permissions'], queryFn: () => jget('/api/permissions') })
    const assignQ = useQuery<Assignments>({ queryKey: ['assignments'], queryFn: () => jget('/api/assignments') })
    return { rolesQ, permsQ, assignQ }
}
function triState(values: boolean[]): 'checked' | 'unchecked' | 'indeterminate' {
    const allTrue = values.every(Boolean)
    const allFalse = values.every((v) => !v)
    if (allTrue) return 'checked'
    if (allFalse) return 'unchecked'
    return 'indeterminate'
}

export default function PermissionsMatrix() {
    const { rolesQ, permsQ, assignQ } = useData()
    const queryClient = useQueryClient()
    const { push } = useToast()


    const [filter, setFilter] = React.useState('')
    const normalizedFilter = filter.trim().toLowerCase()

    const gridRef = React.useRef<HTMLTableElement>(null)

    const roles = rolesQ.data ?? []
    const perms = (permsQ.data ?? []).filter((p) => p.name.toLowerCase().includes(normalizedFilter) || p.id.toLowerCase().includes(normalizedFilter))
    const assignments = assignQ.data ?? {}


    const cellMut = useMutation({
        mutationFn: async (vars: { roleId: string; permissionId: string; value: boolean }) => jpatch('/api/assignments/toggle', vars),
        onMutate: async (vars) => {
            await queryClient.cancelQueries({ queryKey: ['assignments'] })
            const prev = queryClient.getQueryData<Assignments>(['assignments'])
            const next = structuredClone(prev ?? {}) as Assignments
            if (!next[vars.roleId]) next[vars.roleId] = {}
            next[vars.roleId][vars.permissionId] = vars.value
            queryClient.setQueryData(['assignments'], next)
            return { prev }
        },
        onError: (_err, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData(['assignments'], ctx.prev)
            push('Failed to save change. Rolled back.')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['assignments'] })
        },
    })

    const rowMut = useMutation({
        mutationFn: async (vars: { permissionId: string; value: boolean }) => jpatch('/api/assignments/row', vars),
        onMutate: async (vars) => {
            await queryClient.cancelQueries({ queryKey: ['assignments'] })
            const prev = queryClient.getQueryData<Assignments>(['assignments'])
            const next = structuredClone(prev ?? {}) as Assignments
            for (const r of roles) {
                if (!next[r.id]) next[r.id] = {}
                next[r.id][vars.permissionId] = vars.value
            }
            queryClient.setQueryData(['assignments'], next)
            return { prev }
        },
        onError: (_err, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData(['assignments'], ctx.prev)
            push('Bulk row update failed. Rolled back.')
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['assignments'] }),
    })

    const colMut = useMutation({
        mutationFn: async (vars: { roleId: string; value: boolean }) => jpatch('/api/assignments/column', vars),
        onMutate: async (vars) => {
            await queryClient.cancelQueries({ queryKey: ['assignments'] })
            const prev = queryClient.getQueryData<Assignments>(['assignments'])
            const next = structuredClone(prev ?? {}) as Assignments
            const permList = permsQ.data ?? []
            if (!next[vars.roleId]) next[vars.roleId] = {}
                for (const p of permList) next[vars.roleId][p.id] = vars.value
                queryClient.setQueryData(['assignments'], next)
            return { prev }
        },
        onError: (_err, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData(['assignments'], ctx.prev)
            push('Bulk column update failed. Rolled back.')
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['assignments'] }),
    })

    const loading = rolesQ.isLoading || permsQ.isLoading || assignQ.isLoading
    const error = rolesQ.error || permsQ.error || assignQ.error



    if (error) return <div className="text-red-600">Failed to load. Please refresh.</div>
    if (loading) return (
        <div className="space-y-4">
            <div className="max-w-md">
                <input disabled className="w-full rounded-2xl border px-4 py-2" placeholder="Filter permissions…" />
            </div>
            <div className="border rounded-2xl p-8 text-gray-500">Loading…</div>
        </div>
    )

     // Keyboard navigation helpers
   
    // Counts per role and permission (granted)
    const roleCounts = roles.map((r) => {
    const permList = permsQ.data ?? []
    const granted = permList.filter((p) => assignments[r.id]?.[p.id]).length
        return { role: r, granted, total: permList.length }
    })


    const permissionCounts = perms.map((p) => {
    const granted = roles.filter((r) => assignments[r.id]?.[p.id]).length
        return { perm: p, granted, total: roles.length }
    })

    // Tri-state for columns
    const columnState = (roleId: string): 'checked' | 'unchecked' | 'indeterminate' => {
    const values = (permsQ.data ?? []).map((p) => assignments[roleId]?.[p.id] ?? false)
        return triState(values)
    }
    // Tri-state for rows
    const rowState = (permId: string): 'checked' | 'unchecked' | 'indeterminate' => {
    const values = roles.map((r) => assignments[r.id]?.[permId] ?? false)
        return triState(values)
    }

   

    const onCellKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        const td = (e.currentTarget.closest('td') as HTMLTableCellElement | null)
        if (!td || !gridRef.current) return
        const row = td.parentElement as HTMLTableRowElement
        const rowIndex = Array.from(row.parentElement!.children).indexOf(row)
        const colIndex = Array.from(row.children).indexOf(td)


        const moveFocus = (ri: number, ci: number) => {
            const t = gridRef.current!
            const targetRow = t.rows[ri]
            const targetCell = targetRow?.cells[ci]
            const btn = targetCell?.querySelector('button, input') as HTMLElement | null
            btn?.focus()
        }
        switch (e.key) {
            case 'ArrowRight': e.preventDefault(); moveFocus(rowIndex, colIndex + 1); break
            case 'ArrowLeft': e.preventDefault(); moveFocus(rowIndex, colIndex - 1); break
            case 'ArrowDown': e.preventDefault(); moveFocus(rowIndex + 1, colIndex); break
            case 'ArrowUp': e.preventDefault(); moveFocus(rowIndex - 1, colIndex); break
            case 'Enter':
            case ' ': (e.currentTarget as HTMLButtonElement).click(); e.preventDefault(); break
        }
    }
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full max-w-md rounded-2xl border px-4 py-2 focus-ring"
                placeholder="Filter permissions by name…"
                aria-label="Filter permissions"
                />
                <span className="text-xs text-gray-500">{perms.length} / {(permsQ.data ?? []).length} shown</span>
            </div>


            <div className="overflow-auto rounded-2xl border">
                <table ref={gridRef} className="min-w-full text-sm">
                    <thead>
                        <tr>
                            {/* Corner header */}
                                <th className="sticky-corner bg-white border-b border-r p-3 text-left">
                                <div className="font-medium">Permissions</div>
                                </th>
                            {roles.map((r, idx) => (
                                <th key={r.id} className="sticky-top bg-white border-b p-2 text-left align-bottom">
                                    <div className="flex flex-col gap-1 min-w-[10rem]">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="font-medium" title={r.description}>{r.name}</div>
                                                <div className="text-xs text-gray-500">{roleCounts[idx].granted}/{roleCounts[idx].total}</div>
                                            </div>
                                            <TriStateCheckbox
                                            state={columnState(r.id)}
                                            onChange={(value) => colMut.mutate({ roleId: r.id, value })}
                                            label={`Toggle all permissions for role ${r.name}`}
                                            className=""
                                            />
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {perms.map((p, ri) => (
                            <tr key={p.id}>
                                <th scope="row" className="sticky-left bg-white border-b border-r p-3 text-left align-top">
                                    <div className="flex flex-col gap-1 min-w-[16rem]">
                                        <div className="font-medium" title={p.description}>{p.name}</div>
                                            <div className="flex items-center justify-between">
                                                <TriStateCheckbox
                                                state={rowState(p.id)}
                                                onChange={(value) => rowMut.mutate({ permissionId: p.id, value })}
                                                label={`Toggle all roles for permission ${p.name}`}
                                                />
                                                <div className="text-xs text-gray-500">{permissionCounts[ri].granted}/{permissionCounts[ri].total}</div>
                                            </div>
                                    </div>
                                </th>


                                {roles.map((r) => {
                                    const checked = !!assignments[r.id]?.[p.id]
                                    return (
                                        <td key={`${r.id}-${p.id}`} className="border-b p-0">
                                            <button
                                            className={cx(
                                            'w-full h-10 flex items-center justify-center gap-2 focus-ring',
                                            checked ? 'bg-emerald-50 hover:bg-emerald-100' : 'hover:bg-gray-50'
                                            )}
                                            role="gridcell"
                                            aria-selected={checked}
                                            aria-label={`Permission ${p.name} for role ${r.name}`}
                                            onClick={() => cellMut.mutate({ roleId: r.id, permissionId: p.id, value: !checked })}
                                            onKeyDown={onCellKeyDown}
                                            >
                                            <input
                                            type="checkbox"
                                            className="h-4 w-4 pointer-events-none"
                                            readOnly
                                            checked={checked}
                                            aria-label={`Toggle ${p.name} for ${r.name}`}
                                            />
                                            </button>
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>


                {perms.length === 0 && (
                <div className="p-8 text-center text-gray-500">No permissions match your filter.</div>
                )}
            </div>
        </div>
    )
}
