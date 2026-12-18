"use client";

import { useEffect } from "react";
import { EvidenceLogoMark } from "@/views/brand/EvidenceLogo";

const CREATORS = [
  {
    name: "Fellipe Negherbon Prim",
    handle: "@fellipe-prim",
    githubUrl: "https://github.com/fellipe-prim",
  },
  {
    name: "Pedro Paoli Neto",
    handle: "@paoli2004",
    githubUrl: "https://github.com/paoli2004",
  },
] as const;

interface AboutModalProps {
  onClose: () => void;
}

/**
 * Credits & "About Us" modal crediting the two creators with links to their GitHub profiles.
 */
export function AboutModal({ onClose }: AboutModalProps) {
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
      aria-label="Sobre nós"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-amber-400/35 bg-[#16110e] text-[#f3ead8] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-400/20 bg-black/45 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <EvidenceLogoMark className="h-5 w-5" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/85">
              Sobre Nós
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

        {/* Content */}
        <div className="space-y-5 p-6">
          <div className="space-y-2">
            <h3 className="font-serif text-xl font-bold text-[#f5ebd6]">
              Obrigado por jogar Evidence!
            </h3>
            <p className="text-xs leading-relaxed text-stone-300">
              O <span className="font-semibold text-amber-200">Evidence</span>{" "}
              foi idealizado e desenvolvido por{" "}
              <span className="font-semibold text-[#f5ebd6]">
                Pedro Paoli Neto
              </span>{" "}
              e{" "}
              <span className="font-semibold text-[#f5ebd6]">
                Fellipe Negherbon Prim
              </span>{" "}
              como um projeto de dedução multiplayer feito para reunir amigos em
              volta de um bom mistério. Muito obrigado por testar, jogar e fazer
              parte dessa investigação!
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300/80">
              Criadores
            </p>
            <div className="space-y-2">
              {CREATORS.map((creator) => (
                <a
                  key={creator.githubUrl}
                  href={creator.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-stone-800 bg-black/45 px-4 py-3 transition hover:border-amber-400/50 hover:bg-amber-400/10"
                >
                  <div>
                    <p className="font-serif text-sm font-bold text-[#f5ebd6]">
                      {creator.name}
                    </p>
                    <p className="font-mono text-[11px] text-stone-400">
                      {creator.handle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                    </svg>
                    GitHub ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
