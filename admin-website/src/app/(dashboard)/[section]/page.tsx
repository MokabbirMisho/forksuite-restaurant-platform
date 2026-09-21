import { notFound } from "next/navigation";

const sections: Record<string, { title: string; description: string }> = {
  users: { title: "User Management", description: "Restaurant owner account and access settings." },
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = sections[section];
  if (!page) notFound();

  return (
    <section className="admin-card admin-placeholder-card">
      <span className="admin-foundation-badge">UI foundation ready</span>
      <h2>{page.title}</h2>
      <p>{page.description}</p>
      <div className="admin-placeholder-panel">
        This page is connected to the shared admin shell. Its production functionality will be implemented in the next approved feature slice.
      </div>
    </section>
  );
}
