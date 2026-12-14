import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { OBJECT_ID } from '@/lib/validation';
import PageHeader from '@/components/admin/PageHeader';
import FlavourForm from '@/components/admin/FlavourForm';

export default async function EditFlavour({ params }: { params: { id: string } }) {
  const id = OBJECT_ID.test(params.id) ? params.id : null;
  const f = id ? await prisma.flavour.findUnique({ where: { id } }) : null;
  if (!f) notFound();
  const { createdAt, updatedAt, sortOrder, ...rest } = f;
  void createdAt;
  void updatedAt;
  void sortOrder;
  return (
    <>
      <PageHeader title={`Edit ${f.shortName}`} />
      <FlavourForm initial={rest} />
    </>
  );
}
