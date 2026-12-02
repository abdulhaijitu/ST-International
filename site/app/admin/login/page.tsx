import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin";
import PasswordInput from "@/components/PasswordInput";
import { loginAction } from "@/lib/admin-actions";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await currentAdmin()) redirect("/admin");
  const { e } = await searchParams;
  return (
    <form className="login" action={loginAction}>
      <h1>Admin sign in</h1>
      {e === "1" && <p className="msg err" role="alert">Wrong email or password.</p>}
      {e === "2" && <p className="msg err" role="alert">Too many attempts. Try again in 10 minutes.</p>}
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="password">Password</label>
      <PasswordInput id="password" name="password" autoComplete="current-password" required />
      <p><button type="submit" style={{ width: "100%", marginTop: 16 }}>Sign in</button></p>
    </form>
  );
}
