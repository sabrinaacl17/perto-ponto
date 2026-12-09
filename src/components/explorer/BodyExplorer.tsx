import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Phone,
  RotateCcw,
  Siren,
} from "lucide-react";
import bodyUrl from "@/assets/explorer/corpo.webp";
import { useData, useReferenceData } from "@/data/context";
import { useCurrentPlace } from "@/data/placeStore";
import {
  ALERTS,
  BODY_POINTS,
  MENTAL_HEALTH,
  REGION_LABEL,
  SOURCES,
  guidanceFor,
  type AlertId,
  type BodyPoint,
  type Guidance,
  type RegionId,
} from "@/domain/orientacao";
import { whatFromKey } from "@/domain/search";
import { searchHref } from "@/domain/urls";
import { cn } from "@/lib/cn";

// Ilustrações 3D próprias (renderizadas a partir de modelos procedurais; ver docs/redesign/04-explorador-do-corpo.md)
const ORGANS = import.meta.glob<string>("../../assets/explorer/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const organUrl = (name: string) => ORGANS[`../../assets/explorer/${name}.webp`];

type Step =
  | { k: "regiao" }
  | { k: "parte"; point: BodyPoint }
  | { k: "sentindo"; region: RegionId; point: BodyPoint }
  | {
      k: "pergunta";
      item: Guidance;
      i: number;
      unsure: boolean;
      point: BodyPoint;
    }
  | { k: "resultado"; item: Guidance; unsure: boolean; point: BodyPoint }
  | { k: "emergencia"; alert: AlertId; back: Step };

/**
 * "Não sabe qual especialidade procurar?": região do corpo → o que a pessoa sente → uma pergunta de
 * alerta por vez → especialidades que podem avaliar e onde buscar. Sinais de alerta interrompem o
 * fluxo e priorizam o 192. Todo o conteúdo vem de `src/domain/orientacao.ts` (sem IA, sem diagnóstico).
 */
export function BodyExplorer() {
  const ref = useReferenceData();
  const { backend } = useData();
  const demo = backend.mode === "local";
  const [place] = useCurrentPlace();
  const [step, setStep] = useState<Step>({ k: "regiao" });
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // No celular o painel fica abaixo do corpo: a cada passo, traz o painel para a tela.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    panel.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);

  const activePoint =
    "point" in step
      ? step.point
      : step.k === "emergencia" && "point" in step.back
        ? step.back.point
        : null;

  // Traz o cartão da região escolhida para a vista dentro da fileira (sem mexer na rolagem da página).
  const row = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const list = row.current
    const card = activePoint ? list?.querySelector<HTMLElement>(`[data-point="${activePoint.id}"]`) : null
    if (!list || !card) return
    const left = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' })
  }, [activePoint?.id])

  const choosePoint = (p: BodyPoint) =>
    setStep(
      p.regions.length > 1
        ? { k: "parte", point: p }
        : { k: "sentindo", region: p.regions[0], point: p },
    );

  const chooseSituation = (item: Guidance, point: BodyPoint, from: Step) => {
    if (item.immediate)
      return setStep({ k: "emergencia", alert: item.immediate, back: from });
    if (!item.questions.length)
      return setStep({ k: "resultado", item, unsure: false, point });
    setStep({ k: "pergunta", item, i: 0, unsure: false, point });
  };

  const answer = (
    s: Extract<Step, { k: "pergunta" }>,
    a: "sim" | "nao" | "nao-sei",
  ) => {
    if (a === "sim")
      return setStep({
        k: "emergencia",
        alert: s.item.questions[s.i],
        back: s,
      });
    const unsure = s.unsure || a === "nao-sei";
    if (s.i + 1 < s.item.questions.length)
      setStep({ ...s, i: s.i + 1, unsure });
    else setStep({ k: "resultado", item: s.item, unsure, point: s.point });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-8">
      {/* Corpo interativo */}
      <div className="relative mx-auto w-full max-w-[230px] self-start sm:max-w-[290px] lg:max-w-[320px]">
        <span
          className="absolute inset-x-[18%] bottom-[-1.5%] h-[3%] rounded-[50%] bg-navy-900/15 blur-md"
          aria-hidden
        />
        <img
          src={bodyUrl}
          alt=""
          width={900}
          height={1860}
          className="relative block w-full select-none"
          draggable={false}
        />
        {BODY_POINTS.map((p) => {
          const active = activePoint?.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => choosePoint(p)}
              aria-label={p.label}
              aria-pressed={active}
              title={p.label}
              className="group absolute z-10 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span
                className={cn(
                  "absolute rounded-full border border-[#e11d2e]/35 transition-all",
                  active ? "size-9 bg-white/40" : "size-7",
                )}
                aria-hidden
              />
              <span
                className="absolute size-4 rounded-full bg-[#e11d2e]/30 motion-safe:animate-[pp-pulse_2.4s_ease-out_infinite]"
                aria-hidden
              />
              <span
                className={cn(
                  "relative rounded-full bg-[#e11d2e] ring-white transition-transform group-hover:scale-110",
                  active ? "size-3.5 ring-[3px]" : "size-3 ring-2",
                )}
                aria-hidden
              />
              <span
                className={cn(
                  "pointer-events-none absolute left-1/2 top-[calc(100%-4px)] z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-900 px-2.5 py-1 text-[11.5px] font-medium text-white shadow-soft",
                  active
                    ? "block"
                    : "hidden group-hover:block group-focus-visible:block",
                )}
              >
                {p.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        {/* Painel do fluxo */}
        <div
          ref={panel}
          className="flex min-h-[360px] flex-1 scroll-mt-24 flex-col rounded-[28px] border border-white bg-white/90 p-5 shadow-soft backdrop-blur sm:p-7"
          aria-live="polite"
        >
          {step.k === "regiao" ? (
            <>
              <Eyebrow>Passo 1 · Região do corpo</Eyebrow>
              <h3 className="mt-2 text-[22px] font-semibold leading-snug">
                Onde você está sentindo algo?
              </h3>
              <p className="mt-2 max-w-md text-[15px] leading-relaxed text-navy-600">
                Toque num ponto vermelho do corpo ou escolha uma das regiões nos
                cartões. Depois, faremos algumas perguntas simples, uma de cada
                vez.
              </p>
              <SafetyNote className="mt-auto pt-6" />
            </>
          ) : null}

          {step.k === "parte" ? (
            <>
              <Back onClick={() => setStep({ k: "regiao" })} />
              <Eyebrow>{step.point.label}</Eyebrow>
              <h3 className="mt-2 text-[20px] font-semibold leading-snug">
                Qual parte?
              </h3>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {step.point.regions.map((r) => (
                  <Option
                    key={r}
                    onClick={() =>
                      setStep({ k: "sentindo", region: r, point: step.point })
                    }
                  >
                    {REGION_LABEL[r]}
                  </Option>
                ))}
              </div>
              <SafetyNote className="mt-auto pt-6" />
            </>
          ) : null}

          {step.k === "sentindo" ? (
            <Feeling
              region={step.region}
              options={[
                ...guidanceFor(step.region, demo),
                ...(step.region === "cabeca" ? [MENTAL_HEALTH] : []),
              ]}
              onBack={() =>
                setStep(
                  step.point.regions.length > 1
                    ? { k: "parte", point: step.point }
                    : { k: "regiao" },
                )
              }
              onPick={(item) => chooseSituation(item, step.point, step)}
            />
          ) : null}

          {step.k === "pergunta" ? (
            <>
              <Back
                onClick={() =>
                  setStep({
                    k: "sentindo",
                    region: step.item.region,
                    point: step.point,
                  })
                }
              />
              <Eyebrow>
                {step.item.situation} · pergunta {step.i + 1} de{" "}
                {step.item.questions.length}
              </Eyebrow>
              <div className="mt-3 flex gap-1.5" aria-hidden>
                {step.item.questions.map((q, i) => (
                  <span
                    key={q}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      i <= step.i ? "bg-navy-900" : "bg-baby-200",
                    )}
                  />
                ))}
              </div>
              <h3 className="mt-5 text-[21px] font-semibold leading-snug">
                {ALERTS[step.item.questions[step.i]].question}
              </h3>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                <Option onClick={() => answer(step, "sim")}>Sim</Option>
                <Option onClick={() => answer(step, "nao")}>Não</Option>
                <Option onClick={() => answer(step, "nao-sei")}>Não sei</Option>
              </div>
              <SafetyNote className="mt-auto pt-6" />
            </>
          ) : null}

          {step.k === "resultado" ? (
            <Result
              item={step.item}
              unsure={step.unsure}
              placeLabel={place?.label ?? null}
              hrefFor={(key) => searchHref(place, whatFromKey(ref, key))}
              specialties={specialtiesOf(step.item, ref)}
              demo={demo}
              onRestart={() => setStep({ k: "regiao" })}
            />
          ) : null}

          {step.k === "emergencia" ? (
            <Emergency
              alert={step.alert}
              onBack={() => setStep(step.back)}
              onRestart={() => setStep({ k: "regiao" })}
            />
          ) : null}
        </div>

        {/* Cartões das regiões, com ilustrações 3D */}
        <ul
          ref={row}
          className="relative -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 pt-1 scrollbar-thin lg:-ml-28"
          aria-label="Regiões do corpo"
        >
          {BODY_POINTS.map((p) => {
            const active = activePoint?.id === p.id;
            return (
              <li key={p.id} className="snap-start" data-point={p.id}>
                <button
                  type="button"
                  onClick={() => choosePoint(p)}
                  aria-pressed={active}
                  className={cn(
                    "relative flex h-full w-[150px] flex-col rounded-[22px] border p-3 text-left transition-[background,box-shadow,transform] duration-200 sm:w-[164px]",
                    active
                      ? "border-white bg-white shadow-lift"
                      : "border-white/90 bg-white/55 backdrop-blur hover:-translate-y-0.5 hover:bg-white/85",
                  )}
                >
                  {active ? (
                    <span
                      className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-full bg-baby-100 text-navy-900"
                      aria-hidden
                    >
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  ) : null}
                  <img
                    src={organUrl(p.organ)}
                    alt=""
                    width={360}
                    height={360}
                    loading="lazy"
                    className="mx-auto size-[104px] object-contain sm:size-[116px]"
                    draggable={false}
                  />
                  <span className="mt-2 block text-[15.5px] font-semibold leading-tight text-navy-900">
                    {p.label}
                  </span>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-navy-400">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        active ? "bg-gold-500" : "bg-navy-300",
                      )}
                      aria-hidden
                    />
                    {active ? "Selecionada" : "Explorar"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function specialtiesOf(
  item: Guidance,
  ref: ReturnType<typeof useReferenceData>,
) {
  const ids = item.what.need
    ? (ref.needs.find((n) => n.slug === item.what.need)?.specialtyIds ?? [])
    : (item.what.specialties ?? [])
        .map((s) => ref.specialtyBySlug.get(s)?.id)
        .filter((x): x is number => x != null);
  return ids
    .map((id) => ref.specialtyById.get(id))
    .filter((s): s is NonNullable<typeof s> => !!s);
}

function Feeling({
  region,
  options,
  onBack,
  onPick,
}: {
  region: RegionId;
  options: Guidance[];
  onBack: () => void;
  onPick: (g: Guidance) => void;
}) {
  return (
    <>
      <Back onClick={onBack} />
      <Eyebrow>Passo 2 · {REGION_LABEL[region]}</Eyebrow>
      <h3 className="mt-2 text-[20px] font-semibold leading-snug">
        O que você está sentindo nessa região?
      </h3>
      <div className="mt-5 grid gap-2">
        {options.map((o) => (
          <Option key={o.id} onClick={() => onPick(o)}>
            {o.situation}
          </Option>
        ))}
      </div>
      {!options.length ? (
        <p className="mt-4 text-sm text-navy-400">
          Ainda não há orientações validadas para esta região.
        </p>
      ) : null}
      <SafetyNote className="mt-auto pt-6" />
    </>
  );
}

function Result({
  item,
  unsure,
  placeLabel,
  hrefFor,
  specialties,
  demo,
  onRestart,
}: {
  item: Guidance;
  unsure: boolean;
  placeLabel: string | null;
  hrefFor: (key: string) => string;
  specialties: { id: number; slug: string; name: string }[];
  demo: boolean;
  onRestart: () => void;
}) {
  const mainKey = item.what.need
    ? `n:${item.what.need}`
    : specialties[0]
      ? `s:${specialties[0].slug}`
      : "c:unidade_basica";
  return (
    <>
      <Eyebrow>Passo 3 · Sua orientação de busca</Eyebrow>
      <h3 className="mt-2 text-[20px] font-semibold leading-snug">
        Você informou: {item.situation.toLowerCase()} (
        {REGION_LABEL[item.region].toLowerCase()}).
      </h3>
      {unsure ? (
        <p className="mt-3 rounded-2xl bg-[#fff4f4] px-4 py-3 text-[14px] leading-relaxed text-navy-800 ring-1 ring-[#f3c2c4]">
          Você respondeu “não sei” a um sinal de alerta. Na dúvida, ligue{" "}
          <a href="tel:192" className="font-semibold text-danger underline">
            192
          </a>
          : o médico regulador do SAMU orienta pelo telefone.
        </p>
      ) : null}

      <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-500">
        Especialidades que podem avaliar
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {specialties.map((s) => (
          <Link
            key={s.id}
            to={hrefFor(`s:${s.slug}`)}
            className="rounded-full bg-baby-100 px-3 py-1.5 text-[13.5px] font-medium text-navy-800 hover:bg-baby-200"
          >
            {s.name}
          </Link>
        ))}
      </div>
      <p className="mt-2 text-[12.5px] text-navy-400">
        Só um profissional pode avaliar o que você sente. A especialidade
        indicada não garante a solução do problema.
      </p>

      <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-500">
        Próximo passo
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-navy-700">
        {item.guidance}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to={hrefFor(mainKey)}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-navy-900 px-5 text-[13.5px] font-semibold tracking-[0.06em] text-white hover:bg-navy-800"
        >
          ENCONTRAR ATENDIMENTO
          {placeLabel ? ` EM ${placeLabel.toUpperCase()}` : ""}{" "}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link
          to={hrefFor("c:unidade_basica")}
          className="inline-flex h-12 items-center gap-2 rounded-2xl border border-line px-4 text-[13.5px] font-medium text-navy-800 hover:bg-baby-50"
        >
          <Building2 className="size-4" aria-hidden /> Unidades básicas de saúde
        </Link>
      </div>

      <div className="mt-auto pt-6">
        <SourceLine item={item} demo={demo} />
        <button
          type="button"
          onClick={onRestart}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy-600 hover:text-navy-900"
        >
          <RotateCcw className="size-3.5" aria-hidden /> Recomeçar
        </button>
      </div>
    </>
  );
}

function Emergency({
  alert,
  onBack,
  onRestart,
}: {
  alert: AlertId;
  onBack: () => void;
  onRestart: () => void;
}) {
  const a = ALERTS[alert];
  return (
    <div role="alert" className="flex flex-1 flex-col">
      <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-danger">
        <Siren className="size-4" aria-hidden /> Sinal de alerta
      </p>
      <h3 className="mt-2 text-[26px] font-semibold leading-tight text-navy-900">
        Ligue 192 agora (SAMU).
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-navy-700">
        Você indicou: <strong>{a.summary.toLowerCase()}</strong>. Essa situação
        pode precisar de atendimento imediato. Não espere por uma consulta
        agendada.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href="tel:192"
          className="inline-flex h-14 items-center gap-2 rounded-2xl bg-danger px-6 text-[15px] font-semibold text-white shadow-soft hover:brightness-110"
        >
          <Phone className="size-5" aria-hidden /> Ligar para o 192
        </a>
        {a.extra ? (
          <a
            href={`tel:${a.extra.tel}`}
            className="inline-flex h-14 items-center gap-2 rounded-2xl border border-line px-5 text-[14px] font-semibold text-navy-800 hover:bg-baby-50"
          >
            <Phone className="size-4" aria-hidden /> {a.extra.label}
          </a>
        ) : null}
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-navy-500">
        O SAMU é gratuito e funciona 24 horas, em qualquer telefone. Na ligação,
        o médico regulador orienta o que fazer até a equipe chegar.
      </p>
      <div className="mt-auto pt-6">
        <p className="text-[12px] leading-relaxed text-navy-400">
          Critério de alerta:{" "}
          {a.sources.map((s, i) => (
            <span key={s}>
              {i ? " · " : ""}
              {SOURCES[s].url ? (
                <a
                  href={SOURCES[s].url!}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-navy-200 underline-offset-2 hover:text-navy-700"
                >
                  {SOURCES[s].title}
                </a>
              ) : (
                SOURCES[s].title
              )}
            </span>
          ))}
          {a.quote ? <> — “{a.quote}”</> : null}
        </p>
        <div className="mt-3 flex gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy-600 hover:text-navy-900"
          >
            <ArrowLeft className="size-3.5" aria-hidden /> Respondi errado,
            voltar
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy-600 hover:text-navy-900"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Recomeçar
          </button>
        </div>
      </div>
    </div>
  );
}

function SourceLine({ item, demo }: { item: Guidance; demo: boolean }) {
  return (
    <p className="text-[12px] leading-relaxed text-navy-400">
      {item.status === "validado" ? (
        <>
          Orientação validada por {item.validatedBy} em {item.reviewedAt}.{" "}
        </>
      ) : demo ? (
        <span className="mr-1 rounded bg-baby-100 px-1.5 py-0.5 font-medium text-navy-600">
          Em validação profissional
        </span>
      ) : null}
      Referência {item.id} · Fontes:{" "}
      {item.sources.map((s, i) => (
        <span key={s}>
          {i ? " · " : ""}
          {SOURCES[s].url ? (
            <a
              href={SOURCES[s].url!}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-navy-200 underline-offset-2 hover:text-navy-700"
            >
              {SOURCES[s].title}
            </a>
          ) : (
            SOURCES[s].title
          )}
        </span>
      ))}
      . Orientação de busca, não diagnóstico.
    </p>
  );
}

function SafetyNote({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex items-start gap-1.5 text-[12.5px] leading-snug text-navy-400",
        className,
      )}
    >
      <Siren className="mt-px size-3.5 shrink-0 text-danger" aria-hidden />
      <span>
        Orientação de busca, não diagnóstico. Em emergência, ligue{" "}
        <a href="tel:192" className="font-semibold text-navy-700 underline">
          192
        </a>
        .
      </span>
    </p>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-500">
      {children}
    </p>
  );
}

function Back({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-navy-500 hover:text-navy-900"
    >
      <ArrowLeft className="size-3.5" aria-hidden /> Voltar
    </button>
  );
}

function Option({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left text-[15px] font-medium text-navy-800 transition-colors hover:border-baby-500 hover:bg-baby-50"
    >
      {children}
      <ArrowRight className="size-4 shrink-0 text-navy-300" aria-hidden />
    </button>
  );
}
