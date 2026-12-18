"use client";

import { useEffect } from "react";

export interface DetectiveDossier {
  slug: string;
  name: string;
  codename: string;
  color: string;
  education: string;
  specialty: string;
  bio: string;
}

export const DETECTIVE_DOSSIERS: readonly DetectiveDossier[] = [
  {
    slug: "carmesim",
    name: "Detetive Carmesim",
    codename: "A Observadora Silenciosa",
    color: "#dc2626",
    education: "Academia Metropolitana de Criminologia — Turma de Honra",
    specialty: "Microexpressões e interrogatórios discretos",
    bio: "Conhecida pelo sobretudo vinho e pela calma desconcertante, Carmesim raramente faz duas perguntas iguais. Ela prefere escutar os corredores dos grandes hotéis onde segredos costumam escapar antes mesmo da polícia chegar.",
  },
  {
    slug: "ambar",
    name: "Detetive Âmbar",
    codename: "O Veterano das Ruas",
    color: "#d97706",
    education: "Instituto de Investigação Criminal do Porto Velho",
    specialty: "Rastreamento de álibis e redes de informantes",
    bio: "De chapéu fedora surrado e café forte sempre por perto, Âmbar carrega três décadas de casos arquivados na memória. Conhece cada garçom, taxista e porteiro da cidade — e quase sempre descobre quem mentiu antes do jantar esfriar.",
  },
  {
    slug: "safira",
    name: "Detetive Safira",
    codename: "O Analista Frio",
    color: "#2563eb",
    education: "Faculdade de Direito e Ciências Forenses de Revachol",
    specialty: "Dedução lógica e reconstrução de cronologias",
    bio: "Metódico, direto e impossível de blefar. Safira trata cada cena de crime como uma equação sem espaço para palpites vazios. Costuma iniciar suas apurações pelos arquivos oficiais da Prefeitura, onde os interesses ocultos deixam rastro.",
  },
  {
    slug: "esmeralda",
    name: "Detetive Esmeralda",
    codename: "O Estrategista das Sombras",
    color: "#16a34a",
    education: "Escola de Inteligência Tática do Distrito Industrial",
    specialty: "Infiltração urbana e leitura de cena noturna",
    bio: "Criado nos becos cinzentos do setor industrial, Esmeralda domina o lado da cidade que não aparece nos mapas oficiais. Sua boina e seu olhar frio são figura conhecida nas rondas noturnas próximas ao Cemitério.",
  },
  {
    slug: "violeta",
    name: "Detetive Violeta",
    codename: "O Velho Cão de Caça",
    color: "#9333ea",
    education: "Divisão de Homicídios — Formação de Campo (25 anos)",
    specialty: "Pressão psicológica e submundo noturno",
    bio: "Veterano de gravata frouxa e humor ácido, Violeta não confia em relatórios bonitos — prefere o cheiro de fumaça e música alta da Boate, onde os culpados relaxam e acabam entregando mais do que deveriam.",
  },
  {
    slug: "prata",
    name: "Detetive Prata",
    codename: "A Perita Intocável",
    color: "#e4e4e7",
    education: "Centro Europeu de Balística e Perícia Documental",
    specialty: "Evidências físicas e rotas de fuga",
    bio: "Sempre impecável no trench coat claro e atrás dos óculos escuros, Prata enxerga detalhes que passam batido por equipes inteiras. Ela começa vigiando a Estação de Trem — afinal, todo culpado tenta sair da cidade cedo ou tarde.",
  },
];

interface DetectiveDossierModalProps {
  detective: DetectiveDossier;
  onClose: () => void;
  onSelect: (detective: DetectiveDossier) => void;
}

/**
 * Police-file modal displaying a detective's portrait, education, specialty,
 * starting map location, and noir biography.
 */
export function DetectiveDossierModal({
  detective,
  onClose,
  onSelect,
}: DetectiveDossierModalProps) {
  const currentIndex = DETECTIVE_DOSSIERS.findIndex(
    (item) => item.slug === detective.slug
  );

  const goPrevious = () => {
    const prevIndex =
      (currentIndex - 1 + DETECTIVE_DOSSIERS.length) %
      DETECTIVE_DOSSIERS.length;
    onSelect(DETECTIVE_DOSSIERS[prevIndex]);
  };

  const goNext = () => {
    const nextIndex = (currentIndex + 1) % DETECTIVE_DOSSIERS.length;
    onSelect(DETECTIVE_DOSSIERS[nextIndex]);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${detective.name}`}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-400/35 bg-[#16110e] text-[#f3ead8] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top dossier bar */}
        <div className="flex items-center justify-between border-b border-amber-400/20 bg-black/45 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full border border-white/80"
              style={{ backgroundColor: detective.color }}
            />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/85">
              Ficha Oficial
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-400 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            Fechar ✕
          </button>
        </div>

        {/* Main dossier body */}
        <div className="grid gap-5 p-5 sm:grid-cols-[200px_1fr] sm:p-6">
          {/* Portrait */}
          <div className="flex flex-col items-center">
            <div
              className="relative aspect-[3/4] w-44 overflow-hidden rounded-xl border-2 bg-stone-900 bg-cover bg-center shadow-2xl sm:w-full"
              style={{
                borderColor: detective.color,
                backgroundImage: `url('/detectives/${detective.slug}.jpg')`,
              }}
            />
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300/80">
                  {detective.codename}
                </p>
                <h3 className="mt-0.5 font-serif text-2xl font-bold text-[#f5ebd6]">
                  {detective.name}
                </h3>
              </div>

              <div className="space-y-2 rounded-xl border border-stone-800 bg-black/40 p-3.5 text-xs">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Formação
                  </span>
                  <p className="mt-0.5 font-medium text-[#f3ead8]">
                    {detective.education}
                  </p>
                </div>
                <div className="border-t border-stone-800/80 pt-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Especialidade
                  </span>
                  <p className="mt-0.5 font-medium text-amber-200/90">
                    {detective.specialty}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-stone-300">
                {detective.bio}
              </p>
            </div>

            {/* Navigation footer */}
            <div className="flex items-center justify-between border-t border-stone-800 pt-3">
              <button
                type="button"
                onClick={goPrevious}
                className="cursor-pointer rounded-lg border border-stone-700 bg-black/50 px-3 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                ← Anterior
              </button>
              <span className="font-mono text-[11px] text-stone-500">
                {currentIndex + 1} / {DETECTIVE_DOSSIERS.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="cursor-pointer rounded-lg border border-stone-700 bg-black/50 px-3 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                Próximo →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
