import type { NoteBlock, RichText } from "@/lib/types";
import type { Sommaire } from "@/lib/lecture";
import { schemaDepuisUrl } from "@/lib/schemas";
import { Schema } from "@/components/schemas/Schema";

// Deux mises en page pour le même contenu Notion : « compacte » pour l'espace privé, « lecture » pour les articles
// et pages de la vitrine (intertitres ancrés, encadrés, citations en exergue, tableaux).
type Variante = "compacte" | "lecture";
type Contexte = { variante: Variante; sommaire?: Sommaire };

function Rich({ parts, variante }: { parts: RichText[]; variante: Variante }) {
  const lien = variante === "lecture"
    ? "text-marque underline decoration-1 underline-offset-[0.2em] transition-colors hover:decoration-2"
    : "underline";
  return (
    <>
      {parts.map((p, i) => {
        let node: React.ReactNode = p.text;
        if (p.code) node = <code className="rounded bg-sheet-2 px-1 text-[0.9em] ring-1 ring-inset ring-rule">{node}</code>;
        if (p.bold) node = <strong className={variante === "lecture" ? "font-semibold text-titre" : undefined}>{node}</strong>;
        if (p.italic) node = <em>{node}</em>;
        if (p.strikethrough) node = <s>{node}</s>;
        if (p.href) node = <a href={p.href} target="_blank" rel="noopener noreferrer" className={lien}>{node}</a>;
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

function Children({ blocks, ctx }: { blocks: NoteBlock[]; ctx: Contexte }) {
  return blocks.length ? <div className="ml-5 mt-1"><Liste blocks={blocks} ctx={ctx} /></div> : null;
}

function Intertitre({ block, ctx }: { block: NoteBlock; ctx: Contexte }) {
  const entree = ctx.sommaire?.entrees.find((e) => e.id === block.id);
  const niveau = entree?.niveau ?? ctx.sommaire?.niveaux[block.type] ?? 2;
  const content = <Rich parts={block.text} variante="lecture" />;
  if (niveau === 1) {
    return (
      <h2 id={entree?.ancre} className="group scroll-mt-20 pt-8 text-[1.625rem] font-semibold leading-tight tracking-[-0.02em] text-titre text-balance sm:text-[1.75rem]">
        {content}
        {entree && <Ancre ancre={entree.ancre} />}
      </h2>
    );
  }
  return (
    <h3 id={entree?.ancre} className="group scroll-mt-20 pt-4 text-[1.25rem] font-semibold leading-snug tracking-[-0.01em] text-titre text-balance">
      {content}
      {entree && <Ancre ancre={entree.ancre} />}
    </h3>
  );
}

// Lien vers la section, pour la partager : discret, visible au survol et au clavier.
function Ancre({ ancre }: { ancre: string }) {
  return (
    <a
      href={`#${ancre}`}
      aria-label="Lien vers cette section"
      className="ml-2 inline-block align-baseline text-[0.8em] font-normal text-ink-3 no-underline opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
    >
      #
    </a>
  );
}

function Tableau({ block, ctx }: { block: NoteBlock; ctx: Contexte }) {
  const lignes = block.children.filter((r) => r.type === "table_row" && r.cells);
  if (!lignes.length) return null;
  const [entete, ...corps] = block.enTete ? lignes : [null, ...lignes];
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full border-collapse text-left text-[0.9375rem] leading-snug">
        {entete && (
          <thead>
            <tr className="border-b-2 border-marque">
              {entete.cells!.map((c, i) => <th key={i} scope="col" className="px-3 py-2.5 align-bottom font-semibold text-titre"><Rich parts={c} variante={ctx.variante} /></th>)}
            </tr>
          </thead>
        )}
        <tbody>
          {corps.map((r) => r && (
            <tr key={r.id} className="border-b border-rule even:bg-encadre/40">
              {r.cells!.map((c, i) => <td key={i} className="px-3 py-2.5 align-top"><Rich parts={c} variante={ctx.variante} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BlockLecture({ block, ctx }: { block: NoteBlock; ctx: Contexte }) {
  const content = <Rich parts={block.text} variante="lecture" />;
  switch (block.type) {
    case "heading_1":
    case "heading_2":
    case "heading_3":
      return <Intertitre block={block} ctx={ctx} />;
    case "quote":
      // Citation en exergue : la phrase à retenir, en grand, entre deux filets.
      return (
        <blockquote className="relative my-4 border-y border-rule py-7 pl-12 text-[1.25rem] leading-snug text-ink-2 text-pretty sm:pl-14 sm:text-[1.375rem]">
          <span aria-hidden="true" className="absolute top-5 left-0 text-[3.5rem] leading-none font-semibold text-marque select-none">«</span>
          {content}
          <Children blocks={block.children} ctx={ctx} />
        </blockquote>
      );
    case "callout":
      return (
        <aside className="rounded-xl bg-encadre px-5 py-4 text-[1rem] leading-relaxed">
          {content}
          <Children blocks={block.children} ctx={ctx} />
        </aside>
      );
    case "table":
      return <Tableau block={block} ctx={ctx} />;
    case "image": {
      if (!block.url) return null;
      const schema = schemaDepuisUrl(block.url);
      return (
        <figure className="space-y-2">
          {schema
            ? <Schema nom={schema} />
            // eslint-disable-next-line @next/next/no-img-element -- image externe, sans optimisation Next
            : <img src={block.url} alt={block.text.map((t) => t.text).join("")} loading="lazy" className="w-full rounded-xl ring-1 ring-rule" />}
          {block.text.length > 0 && <figcaption className="text-sm text-ink-3">{content}</figcaption>}
        </figure>
      );
    }
    case "divider":
      return <hr className="mx-auto my-6 w-24 border-rule-2" />;
    default:
      return <BlockCompacte block={block} ctx={ctx} />;
  }
}

function BlockCompacte({ block, ctx }: { block: NoteBlock; ctx: Contexte }) {
  const content = <Rich parts={block.text} variante={ctx.variante} />;
  switch (block.type) {
    case "heading_1":
      return <h2 className="mt-4 text-xl font-semibold">{content}</h2>;
    case "heading_2":
      return <h3 className="mt-4 text-lg font-semibold">{content}</h3>;
    case "heading_3":
      return <h4 className="mt-3 font-semibold">{content}</h4>;
    case "quote":
      return <blockquote className="rounded-lg bg-sheet-2 px-4 py-3 italic text-ink-2 ring-1 ring-inset ring-rule">{content}<Children blocks={block.children} ctx={ctx} /></blockquote>;
    case "callout":
      return <div className="rounded-lg bg-prusse-soft p-3">{content}<Children blocks={block.children} ctx={ctx} /></div>;
    case "table":
      return <Tableau block={block} ctx={ctx} />;
    case "code":
      return <pre className="overflow-x-auto rounded-lg bg-sheet-2 p-3 text-sm ring-1 ring-inset ring-rule"><code>{block.text.map((t) => t.text).join("")}</code></pre>;
    case "divider":
      return <hr className="border-rule" />;
    case "to_do":
      return (
        <div>
          <label className="flex gap-2">
            <input type="checkbox" checked={block.checked} readOnly disabled className="mt-1 shrink-0" />
            <span className={block.checked ? "line-through opacity-70" : ""}>{content}</span>
          </label>
          <Children blocks={block.children} ctx={ctx} />
        </div>
      );
    case "bookmark":
    case "embed":
    case "link_preview":
      return block.url ? <p><a href={block.url} target="_blank" rel="noopener noreferrer" className="break-all underline">{block.url}</a></p> : null;
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return block.url ? <img src={block.url} alt="" className="max-w-full rounded-lg" /> : null;
    case "paragraph":
    case "toggle":
    case "child_page":
      return block.text.length || block.children.length ? <div><p>{content}</p><Children blocks={block.children} ctx={ctx} /></div> : null;
    default:
      return block.text.length ? <p>{content}</p> : null;
  }
}

// Regroupe les éléments de liste consécutifs dans un <ul> ou un <ol>.
function Liste({ blocks, ctx }: { blocks: NoteBlock[]; ctx: Contexte }) {
  const lecture = ctx.variante === "lecture";
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const kind = blocks[i].type;
    if (kind === "bulleted_list_item" || kind === "numbered_list_item") {
      const items: NoteBlock[] = [];
      while (i < blocks.length && blocks[i].type === kind) items.push(blocks[i++]);
      i--;
      const List = kind === "bulleted_list_item" ? "ul" : "ol";
      out.push(
        <List key={items[0].id} className={`${List === "ul" ? "list-disc" : "list-decimal"} ml-5 ${lecture ? "space-y-2 marker:text-marque" : "space-y-1"}`}>
          {items.map((it) => <li key={it.id} className={lecture ? "pl-1" : undefined}><Rich parts={it.text} variante={ctx.variante} /><Children blocks={it.children} ctx={ctx} /></li>)}
        </List>,
      );
    } else {
      out.push(lecture ? <BlockLecture key={blocks[i].id} block={blocks[i]} ctx={ctx} /> : <BlockCompacte key={blocks[i].id} block={blocks[i]} ctx={ctx} />);
    }
  }
  return <>{out}</>;
}

export function NoteBlocks({ blocks, variante = "compacte", sommaire }: { blocks: NoteBlock[]; variante?: Variante; sommaire?: Sommaire }) {
  const ctx = { variante, sommaire };
  if (variante === "lecture") {
    return <div className="max-w-[68ch] space-y-5 text-[1.0625rem] leading-[1.75] text-lecture sm:text-[1.125rem]"><Liste blocks={blocks} ctx={ctx} /></div>;
  }
  return <div className="max-w-[72ch] space-y-3 leading-relaxed"><Liste blocks={blocks} ctx={ctx} /></div>;
}
