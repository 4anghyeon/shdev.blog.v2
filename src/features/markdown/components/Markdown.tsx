import { cva } from "class-variance-authority";
import parse, {
  type DOMNode,
  domToReact,
  Element,
  type HTMLReactParserOptions,
} from "html-react-parser";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { AnchorCopyButton } from "#/features/markdown/components/AnchorCopyButton";
import { Blockquote } from "#/features/markdown/components/BlockQuote";
import { CodeBlock } from "#/features/markdown/components/CodeBlock";
import { ExampleComponents } from "#/features/markdown/components/custom-components/example-components";
import { ExampleSkeletons } from "#/features/markdown/components/custom-components/example-skeletons";
import { MarkdownLink } from "#/features/markdown/components/MarkdownLink";
import { SectionDivider } from "#/features/markdown/components/SectionDivider";
import { ZoomableImage } from "#/features/markdown/components/ZoomableImage";
import {
  fitPostImageSize,
  resolvePostImageSrc,
} from "#/features/markdown/utils/post-image";
import { BrushBorder } from "#/shared/components/BrushBorder";
import { BrushDivider } from "#/shared/components/BrushDivider";
import { cn } from "#/shared/lib/tailwind";

// GitHub 스타일 알림(> [!NOTE] 등). rehype-github-alerts가 붙인 클래스로 종류를 판별한다
const ALERT_TYPES = ["note", "tip", "important", "warning", "caution"] as const;

const alertVariants = cva(
  "before:mask-brush-frame relative my-6 p-4 before:pointer-events-none before:absolute before:-inset-[5px] [&>*]:last:mb-0 [&>p]:nth-2:mt-0 [&>p]:first:mt-0 [&>p]:first:mb-1.5 [&>p]:first:flex [&>p]:first:items-center [&>p]:first:gap-2 [&>p]:first:font-bold",
  {
    variants: {
      type: {
        note: "bg-ink/5 before:bg-ink/55 [&>p>svg]:fill-ink [&>p]:first:text-ink",
        tip: "bg-pigment-celadon/5 before:bg-pigment-celadon/55 [&>p>svg]:fill-pigment-celadon [&>p]:first:text-pigment-celadon",
        important:
          "bg-pigment-indigo/5 before:bg-pigment-indigo/55 [&>p>svg]:fill-pigment-indigo [&>p]:first:text-pigment-indigo",
        warning:
          "bg-pigment-ochre/5 before:bg-pigment-ochre/55 [&>p>svg]:fill-pigment-ochre [&>p]:first:text-pigment-ochre",
        caution:
          "border-l-2 bg-paper bg-seal/5 before:bg-seal/55 [&>p>svg]:fill-seal [&>p]:first:text-seal",
      },
    },
  },
);

/** 같은 레벨에서 앞쪽에 h2가 하나라도 있는지 확인한다 */
const hasPreviousH2 = (node: Element) => {
  for (let prev = node.prev; prev; prev = prev.prev) {
    if (prev instanceof Element && prev.name === "h2") return true;
  }
  return false;
};

/** 노드 아래의 모든 텍스트를 이어 붙여 반환한다 */
const getTextContent = (node: Element["children"][number]): string => {
  if ("data" in node) return node.data;
  if ("children" in node) {
    return node.children.map(getTextContent).join("");
  }
  return "";
};

/** 태그 이름에 해당하는 커스텀 컴포넌트의 이름을 찾는다. HTML을 파싱하면 태그 이름이 소문자로 바뀌므로 대소문자를 무시한다 */
const findComponentName = (tagName: string) =>
  Object.keys(ExampleComponents).find((key) => key.toLowerCase() === tagName) as
    | keyof typeof ExampleComponents
    | undefined;

type MarkdownProps = {
  markup: string;
  slug: string;
  className?: string;
};

export function Markdown({ markup, slug, className }: MarkdownProps) {
  const options: HTMLReactParserOptions = {
    replace: (domNode) => {
      if (domNode instanceof Element) {
        const domName = domNode.name;

        if (domName === "h2") {
          return (
            <div className="mt-14 mb-3">
              {hasPreviousH2(domNode) && (
                <SectionDivider className="mt-12 mb-20 lg:mt-20 lg:mb-28" />
              )}
              <h2
                id={domNode.attribs.id}
                className="group flex scroll-m-20 items-center gap-1.5 font-bold text-2xl tracking-tight lg:scroll-m-36"
              >
                {domToReact(domNode.children as DOMNode[])}
                <AnchorCopyButton anchor={`#${domNode.attribs.id}`} />
              </h2>
            </div>
          );
        }
        if (domName === "h3") {
          return (
            <div className="mt-10 mb-3">
              <h3
                id={domNode.attribs.id}
                className="group flex scroll-m-20 items-center gap-1.5 font-semibold text-xl tracking-tight lg:scroll-m-36"
              >
                {domToReact(domNode.children as DOMNode[])}
                <AnchorCopyButton anchor={`#${domNode.attribs.id}`} />
              </h3>
            </div>
          );
        }

        if (domName === "h4") {
          return (
            <div className="mt-10 mb-3">
              <h4
                id={domNode.attribs.id}
                className="group flex scroll-m-20 items-center gap-1.5 font-semibold text-lg tracking-tight lg:scroll-m-36"
              >
                {domToReact(domNode.children as DOMNode[])}
                <AnchorCopyButton anchor={`#${domNode.attribs.id}`} />
              </h4>
            </div>
          );
        }

        if (domName === "p") {
          // p 안에 img가 있으면 p를 div로 교체
          const hasImage = domNode.children.some(
            (child) => child instanceof Element && child.name === "img",
          );

          const hasTag = domNode.children.every(
            (child) => child instanceof Element && child.type === "tag",
          );

          // 목록 항목 안의 문단은 항목 사이 간격만 남기고 위아래 여백을 줄인다
          const isInListItem =
            domNode.parent instanceof Element && domNode.parent.name === "li";

          if (hasImage || hasTag) {
            return (
              <div
                className={cn(
                  "leading-[1.6]",
                  isInListItem ? "mt-3 mb-0" : "my-3",
                )}
              >
                {domToReact(domNode.children as DOMNode[], options)}
              </div>
            );
          }

          // 커스텀 컴포넌트는 div로 감싸는데, p 안에는 div를 넣을 수 없다
          const hasComponent = domNode.children.some(
            (child) =>
              child instanceof Element && findComponentName(child.name),
          );
          const Paragraph = hasComponent ? "div" : "p";

          return (
            <Paragraph
              className={cn(
                "leading-[1.6]",
                isInListItem ? "mt-1 mb-0" : "mt-5 mb-3",
              )}
            >
              {domToReact(domNode.children as DOMNode[], options)}
            </Paragraph>
          );
        }

        if (domName === "a") {
          return (
            <MarkdownLink href={domNode.attribs.href}>
              {domToReact(domNode.children as DOMNode[], options)}
            </MarkdownLink>
          );
        }

        if (domName === "strong") {
          return (
            <strong className="break-keep font-bold">
              {domToReact(domNode.children as DOMNode[], options)}
            </strong>
          );
        }

        if (domName === "ul") {
          const parent = domNode.parent;
          const isParentNull = !parent;
          return (
            <ul
              className={cn("wrap-break-word mt-2 list-disc ps-5", {
                "[&>li]:mb-0.5": isParentNull,
              })}
            >
              {domToReact(domNode.children as DOMNode[], options)}
            </ul>
          );
        }

        if (domName === "ol") {
          const parent = domNode.parent;
          const isParentNull = !parent;
          return (
            <ol
              className={cn("wrap-break-word mt-2 list-decimal ps-5", {
                "[&>li]:mb-0.5": isParentNull,
              })}
            >
              {domToReact(domNode.children as DOMNode[], options)}
            </ol>
          );
        }

        if (domName === "li") {
          return (
            <li className="leading-relaxed">
              {domToReact(domNode.children as DOMNode[], options)}
            </li>
          );
        }

        if (domName === "hr") {
          return <BrushDivider className="my-15" />;
        }

        if (domName === "img") {
          const { title, width, height, ...attribs } = domNode.attribs;
          const resolvedSrc = resolvePostImageSrc(attribs.src ?? "", slug);
          const size =
            width && height
              ? fitPostImageSize(Number(width), Number(height))
              : { width, height };
          return (
            <figure className="my-3">
              <div className="hanji flex w-full items-center justify-center rounded-xs bg-paper p-2 lg:p-5">
                <ZoomableImage
                  {...attribs}
                  {...size}
                  loading="lazy"
                  className="max-h-100 rounded-xs bg-stone-50 shadow-lg shadow-stone-400/50 dark:bg-stone-100 dark:shadow-stone-950/50"
                  alt={attribs.alt}
                  src={resolvedSrc}
                />
              </div>
              {title && (
                <figcaption className="bg-linear-to-b from-paper to-transparent px-4 pt-1 pb-4 text-center text-ink-muted text-xs">
                  <BrushBorder as="span" className="inline-block pb-0.5">
                    {title}
                  </BrushBorder>
                </figcaption>
              )}
            </figure>
          );
        }

        if (domName === "div") {
          const domClass = domNode.attribs.class;
          return (
            <div
              className={alertVariants({
                type: ALERT_TYPES.find((type) => domClass?.includes(type)),
              })}
            >
              {domToReact(domNode.children as DOMNode[], options)}
            </div>
          );
        }

        if (domName === "pre") {
          const codeElement = domNode.children.find(
            (child): child is Element =>
              child instanceof Element && child.name === "code",
          );

          if (codeElement) {
            const meta = codeElement.attribs?.["data-meta"] ?? "";
            const lang = codeElement.attribs?.["data-lang"] ?? "";
            const pathnameMatch = meta.match(/pathname="([^"]+)"/);
            const pathname = pathnameMatch?.[1];

            const code = getTextContent(codeElement);

            return (
              <div className="my-5">
                <CodeBlock code={code} language={lang} pathname={pathname}>
                  {domToReact([domNode])}
                </CodeBlock>
              </div>
            );
          }
        }

        if (domName === "code") {
          return (
            <code className="rounded-xs bg-paper-hover px-[0.3rem] py-[0.2rem] font-ubuntu-mono text-seal text-sm">
              {domToReact(domNode.children as DOMNode[])}
            </code>
          );
        }

        if (domName === "details") {
          const summaryNode = domNode.children.find(
            (child): child is Element =>
              child instanceof Element && child.name === "summary",
          );
          const contentNodes = domNode.children.filter(
            (child) => !(child instanceof Element && child.name === "summary"),
          );
          return (
            <details className="group my-5 rounded-xs border border-line-subtle open:border-line">
              {summaryNode && domToReact([summaryNode] as DOMNode[], options)}
              <div className="px-4 pb-2">
                {domToReact(contentNodes as DOMNode[], options)}
              </div>
            </details>
          );
        }

        if (domName === "summary") {
          return (
            <summary className="flex cursor-pointer select-none list-none items-center gap-2 rounded-xs px-4 py-3 font-semibold text-ink-strong hover:bg-paper-hover [&::-webkit-details-marker]:hidden">
              <span className="transition-transform duration-200 group-open:rotate-90">
                <ChevronRight className="size-4" />
              </span>
              {domToReact(domNode.children as DOMNode[], options)}
            </summary>
          );
        }

        if (domName === "table") {
          return (
            <div className="my-5 overflow-x-auto rounded-xs border border-line-subtle">
              <table className="w-full border-separate border-spacing-0">
                {domToReact(domNode.children as DOMNode[], options)}
              </table>
            </div>
          );
        }

        if (domName === "th") {
          return (
            <th className="hanji border-line-subtle border-b bg-paper px-3 py-2 text-left font-semibold text-ink-strong text-sm">
              {domToReact(domNode.children as DOMNode[], options)}
            </th>
          );
        }

        if (domName === "td") {
          return (
            <td className="text-nowrap border-line-subtle border-b px-3 py-2 text-ink text-sm [&_img]:max-w-none">
              {domToReact(domNode.children as DOMNode[], options)}
            </td>
          );
        }

        if (domName === "blockquote") {
          const attribs = domNode.attribs;
          return (
            <Blockquote attribs={attribs}>
              {domToReact(domNode.children as DOMNode[], options)}
            </Blockquote>
          );
        }

        const componentName = findComponentName(domName);

        if (componentName) {
          const Component = ExampleComponents[componentName];
          return (
            <div className="not-prose my-5">
              <Suspense fallback={ExampleSkeletons[componentName]}>
                {/*@ts-ignore*/}
                <Component
                  {...domNode.attribs}
                  className={domNode.attribs.class}
                >
                  {domToReact(domNode.children as DOMNode[], options)}
                </Component>
              </Suspense>
            </div>
          );
        }
      }
    },
  };

  return <div className={className}>{parse(markup, options)}</div>;
}
