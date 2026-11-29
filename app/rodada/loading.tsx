export default function LoadingCentralRodada() {
  return (
    <div className="mx-auto min-h-[70dvh] max-w-7xl animate-pulse px-4 py-8 md:px-10 md:py-12">
      <div className="h-3 w-32 rounded bg-white/[0.06]" />
      <div className="mt-4 h-11 w-72 rounded-lg bg-white/[0.07]" />
      <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <div className="h-28 rounded-2xl bg-white/[0.045]" />
          <div className="h-56 rounded-2xl bg-white/[0.045]" />
          <div className="h-56 rounded-2xl bg-white/[0.045]" />
        </div>
        <div className="h-96 rounded-2xl bg-white/[0.045]" />
      </div>
    </div>
  );
}
