import { z } from 'zod'


export const RoleSchema = z.object({
id: z.string().min(1),
name: z.string().min(1),
description: z.string().optional(),
})


export const PermissionSchema = z.object({
id: z.string().min(1),
name: z.string().min(1),
description: z.string().optional(),
group: z.string().optional(),
})


export const AssignmentsSchema = z.record(z.record(z.boolean()))


export const ToggleBodySchema = z.object({
roleId: z.string().min(1),
permissionId: z.string().min(1),
value: z.boolean(),
})


export const RowBodySchema = z.object({
permissionId: z.string().min(1),
value: z.boolean(),
})


export const ColumnBodySchema = z.object({
roleId: z.string().min(1),
value: z.boolean(),
})