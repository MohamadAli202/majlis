import ShellChrome from "./ShellChrome";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  return (
    <ShellChrome
      user={
        user
          ? { id: user.id, name: user.name, email: user.email }
          : null
      }
    >
      {children}
    </ShellChrome>
  );
}
