export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl font-bold tracking-tight">PumpPrices</h1>

        <p className="mt-4 text-lg text-zinc-300">
          Find the cheapest fuel near you.
        </p>

        <form
          action="/results"
          method="GET"
          className="mt-10 flex flex-col sm:flex-row gap-3 justify-center"
        >
          <input
            type="text"
            name="postcode"
            placeholder="Enter postcode"
            className="w-full sm:w-80 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none"
          />

          <button
            type="submit"
            className="rounded-xl bg-white px-6 py-3 font-medium text-black"
          >
            Find fuel
          </button>
        </form>

        <p className="mt-4 text-sm text-zinc-500">
          UK fuel prices, simple and fast.
        </p>
      </div>
    </main>
  );
}