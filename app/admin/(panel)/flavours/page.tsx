import { Plus } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ButtonLink } from '@/components/ui/Button';
import PageHeader from '@/components/admin/PageHeader';
import FlavourList from '@/components/admin/FlavourList';

export default async function FlavoursAdmin() {
  const flavours = await prisma.flavour.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  return (
    <>
      <PageHeader title="Flavours">
        <ButtonLink href="/admin/flavours/new" variant="white">
          <Plus size={16} aria-hidden /> New flavour
        </ButtonLink>
      </PageHeader>
      <p className="mb-4 text-sm text-white/50">Drag to change the order of the homepage carousel. Inactive flavours are hidden from the shop.</p>
      <FlavourList
        initial={flavours.map((f) => ({ id: f.id, name: f.name, price: f.price, stock: f.stock, active: f.active, bgFrom: f.bgFrom, bgTo: f.bgTo }))}
      />
    </>
  );
}
