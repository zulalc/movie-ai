import { Settings } from "@/components/auth/settings/settings";

async function SettingsPage({ params }: { params: Promise<{ path: string }> }) {
  const { path } = await params;
  return (
    <main className="container mx-auto max-w-3xl px-4 py-8">
      <Settings path={path} />
    </main>
  );
}

export default SettingsPage;
