import Link from 'next/link'
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback'
import type { LetterProfile, PastorLetter } from '../../../lib/pastor-letter'
import { hasImageAsset, urlFor } from '../../../sanity/lib/image'

type TextBlocks = PastorLetter['body']

// These three small fields accept only spans and the local accent mark.
function paragraphs(blocks: TextBlocks) {
  return (blocks ?? []).filter(block => block?.children?.some(span => span?.text?.trim()))
}

function inline(block: NonNullable<TextBlocks>[number]) {
  return block.children?.map(span => span?.marks?.includes('accent')
    ? <em key={span._key}>{span.text}</em>
    : span?.text)
}

type Props = {
  letter: PastorLetter
  profile: LetterProfile
  preview?: boolean
}

export function PastorGreeting({ letter, profile, preview }: Props) {
  if (letter.visible === false) return null

  const heading = paragraphs(letter.heading)[0]
  const intro = paragraphs(letter.intro)
  const body = paragraphs(letter.body)
  if (!heading && !intro.length && !body.length) return null

  const custom = letter.authorMode === 'custom'
  const member = letter.authorMode === 'none' ? null : profile
  const name = (custom ? letter.author : member?.name)?.trim()
  const role = (custom ? letter.role : member?.title)?.trim()
  const slug = member?.slug?.trim()
  const href = letter.linkProfile !== false && slug && !/[/?#\\]/.test(slug) && slug !== '.' && slug !== '..'
    ? `/team/${encodeURIComponent(slug)}` : null
  const signature = name && (
    <>
      <strong>{name}</strong>
      {role && <small>{role}</small>}
    </>
  )
  const override = hasImageAsset(letter.photo)
  const photo = override ? letter.photo : !custom && name ? member?.photo : null
  const src = letter.showPhoto !== false && hasImageAsset(photo)
    ? urlFor(photo).width(960).fit('max').quality(90).url() : null

  return (
    <div className="pastor-letter">
      <section className="letter-paper" aria-label={letter.preTitle?.trim() || 'Вітання пастора'}>
        <div className={src ? 'letter-layout' : 'letter-layout no-photo'}>
          {src && (
            <figure>
              <div className="letter-crop">
                <ImageWithFallback
                  src={src}
                  alt={name || 'Портрет'}
                  className={override ? undefined : 'profile-photo'}
                  fill
                  sizes="(max-width: 639px) 250px, (max-width: 1099px) 340px, 490px"
                  quality={90}
                />
              </div>
            </figure>
          )}
          <div className="letter-lead">
            {letter.preTitle?.trim() && <p className="letter-label">{letter.preTitle.trim()}</p>}
            {heading && <h2>{inline(heading)}</h2>}
            {intro.map(block => <p key={block._key}>{inline(block)}</p>)}
          </div>
          <div className="letter-end">
            {body.map(block => <p key={block._key}>{inline(block)}</p>)}
            {signature && (href
              ? <Link className="letter-author" href={href} target={preview ? '_blank' : undefined} prefetch={false}>{signature}</Link>
              : <span className="letter-author">{signature}</span>)}
          </div>
        </div>
      </section>
    </div>
  )
}


