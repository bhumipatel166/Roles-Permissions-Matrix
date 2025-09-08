import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import type { Assignments, Permission, Role } from './types'


const DATA_DIR = '/tmp'
const FILE = join(DATA_DIR, 'permissions.json')


type DB = { roles: Role[]; permissions: Permission[]; assignments: Assignments }


let db: DB | null = null


function seed(): DB {
    const roles: Role[] = [
        { id: 'admin', name: 'Admin', description: 'Full access' },
        { id: 'manager', name: 'Manager', description: 'Team and pipeline' },
        { id: 'analyst', name: 'Analyst', description: 'Read-only analytics' },
    ]


    const permissions: Permission[] = [
        { id: 'leads.read', name: 'Leads — Read' },
        { id: 'leads.write', name: 'Leads — Write' },
        { id: 'deals.read', name: 'Deals — Read' },
        { id: 'deals.write', name: 'Deals — Write' },
        { id: 'templates.manage', name: 'Templates — Manage' },
        { id: 'users.manage', name: 'Users — Manage' },
        { id: 'billing.read', name: 'Billing — Read' },
        { id: 'billing.write', name: 'Billing — Write' },
    ]


    const assignments: Assignments = {}
    for (const r of roles) assignments[r.id] = {}
    for (const r of roles) for (const p of permissions) assignments[r.id][p.id] = false

    for (const p of permissions) assignments['admin'][p.id] = true

    for (const p of permissions) assignments['manager'][p.id] = true
    assignments['manager']['users.manage'] = false
    assignments['manager']['billing.write'] = false

    for (const p of permissions) assignments['analyst'][p.id] = p.id.endsWith('.read')


    return { roles, permissions, assignments }
}


function load(): DB {
    try {
        if (existsSync(FILE)) {
            const raw = readFileSync(FILE, 'utf-8');
            const parsed = JSON.parse(raw) as DB;
            const all = seed();
            const norm: Assignments = {}
            for (const r of all.roles) {
                norm[r.id] = {}
                for (const p of all.permissions) {
                    norm[r.id][p.id] = parsed.assignments?.[r.id]?.[p.id] ?? false
                }
            }
            return { roles: all.roles, permissions: all.permissions, assignments: norm }
        }
    } catch (e) {
        console.error('Failed to read persisted data, reseeding. Error:', e)
    }
    return seed()
}


function persist(current: DB) {
try {
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })
writeFileSync(FILE, JSON.stringify(current, null, 2), 'utf-8')
} catch (e) {
console.error('Failed to persist data:', e)
}
}

function getDB(): DB {
if (!db) db = load()
return db
}


export function getRoles(): Role[] { return getDB().roles }
export function getPermissions(): Permission[] { return getDB().permissions }
export function getAssignments(): Assignments { return getDB().assignments }


export function setAssignment(roleId: string, permissionId: string, value: boolean) {
const d = getDB()
if (!d.assignments[roleId]) d.assignments[roleId] = {}
d.assignments[roleId][permissionId] = value
persist(d)
}


export function setRow(permissionId: string, value: boolean) {
const d = getDB()
for (const role of d.roles) {
if (!d.assignments[role.id]) d.assignments[role.id] = {}
d.assignments[role.id][permissionId] = value
}
persist(d)
}


export function setColumn(roleId: string, value: boolean) {
const d = getDB()
for (const perm of d.permissions) {
if (!d.assignments[roleId]) d.assignments[roleId] = {}
d.assignments[roleId][perm.id] = value
}
persist(d)
}