interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <main className="min-h-screen bg-[#0f1117] px-4 py-16 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm uppercase tracking-[0.3em] text-[#3b82f6]">
          Categoria
        </p>
        <h1 className="mt-4 text-4xl font-semibold capitalize">{params.slug}</h1>
        <p className="mt-4 text-gray-400">
          Pagina de categoria em construcao.
        </p>
      </div>
    </main>
  );
}
