import { readSession } from "@/lib/auth";

export async function CsrfField() {
  const session = await readSession();
  if (!session) return null;
  return <input type="hidden" name="csrf" value={session.csrf} />;
}
