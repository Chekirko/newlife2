import type { Homepage } from '@/sanity/lib/sanity.types'

// Studio stores [] for markDefs even though TypeGen infers null for blocks without annotations.
type Blocks = NonNullable<Homepage['pastorGreeting']>['body']
export type AccentParagraph = Omit<NonNullable<Blocks>[number], 'markDefs'>

// Keys are local to their array. Studio can start an existing homepage from the same copy as the site.
export function paragraph(key: string, before: string, accent = '', after = '') {
  return {
    _type: 'block' as const, _key: key, style: 'normal' as const, markDefs: [],
    children: [before, accent, after].flatMap((text, index) => text ? [{
      _type: 'span' as const, _key: `span${index}`, text, marks: index === 1 ? ['accent'] : [],
    }] : []),
  }
}

export function paragraphs(blocks?: AccentParagraph[]) {
  return (blocks ?? []).filter(block => block?.children?.some(span => span?.text?.trim()))
}

export function inline(block: AccentParagraph) {
  return block.children?.map(span => span?.marks?.includes('accent')
    ? <em key={span._key}>{span.text}</em>
    : span?.text)
}
