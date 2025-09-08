import PermissionsMatrix from '@/components/PermissionsMatrix';


export const dynamic = 'force-dynamic';

export default async function Page() {
    return (
        <section className="space-y-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-2xl md:text-3xl font-semibold">Roles × Permissions</h1>
            </header>
            <PermissionsMatrix />
        </section>
    )
}