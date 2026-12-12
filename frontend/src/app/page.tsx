// Render on every request. The build has no API to call.
export const revalidate = 0;

type Health = { status: string; sqlite_version: string };

async function getHealth(): Promise<Health> {
  const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8000";
  const response = await fetch(`${apiOrigin}/api/health`);
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  return response.json();
}

export default async function HomePage() {
  const health = await getHealth();

  return (
    <main className="p-12">
      <h1 className="text-3xl font-semibold">Stays</h1>
      <p className="mt-2">
        API: {health.status}, SQLite {health.sqlite_version}
      </p>
    </main>
  );
}
