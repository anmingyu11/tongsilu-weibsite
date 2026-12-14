/**
 * JSON-LD 注入组件（服务端渲染）。
 * 节点内容全部来自 lib/seo 的常量，不含用户输入。
 */
type JsonLdNode = Record<string, unknown>;

export default function JsonLd({ nodes }: { nodes: JsonLdNode[] }) {
  const payload = { "@context": "https://schema.org", "@graph": nodes };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
