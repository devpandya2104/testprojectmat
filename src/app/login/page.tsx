import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const { from = "/", error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-rose-50 via-white to-white px-4">
      <form
        action={login}
        className="w-full max-w-sm space-y-5 rounded-3xl border border-rose-100 bg-white p-8 shadow-lg"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-neutral-900">
            Shortlist <span className="text-rose-500">💛</span>
          </h1>
          <p className="mt-1 text-base text-neutral-500">Enter the password to continue.</p>
        </div>
        <input type="hidden" name="from" value={from} />
        <input
          type="password"
          name="password"
          placeholder="Password"
          autoFocus
          className="w-full rounded-2xl border border-neutral-300 px-4 py-3.5 text-lg outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
        />
        {error && (
          <p className="text-base text-red-600">Incorrect password. Try again.</p>
        )}
        <button
          type="submit"
          className="w-full rounded-2xl bg-rose-500 px-4 py-3.5 text-lg font-medium text-white hover:bg-rose-600 active:bg-rose-700"
        >
          Enter
        </button>
      </form>
    </div>
  );
}
