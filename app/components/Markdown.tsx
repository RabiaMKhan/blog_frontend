import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// react-markdown never renders raw HTML from the text and drops unsafe links like
// "javascript:", so posts written by any user are safe to show.
// Only pass the attributes we need: react-markdown also sends a `node` prop that isn't valid on DOM tags
const components: Components = {
  a: ({ href, title, children }) => {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        title={title}
        {...(external && { target: "_blank", rel: "noopener noreferrer nofollow ugc" })}
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt, title }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} title={title} loading="lazy" referrerPolicy="no-referrer" />
  ),
};

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-blog max-w-none prose-headings:font-medium prose-a:underline-offset-2 prose-img:rounded-lg">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
