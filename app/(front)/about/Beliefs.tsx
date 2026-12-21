import { BeliefSymbol } from '@/components/BeliefSymbol'
import type { AboutContent } from '@/lib/about-data'
import { getBeliefSymbol } from '@/lib/belief-symbols'
import { ChurchIllustration } from './ChurchIllustration'

export function Beliefs({ beliefs }: { beliefs: AboutContent['beliefs'] }) {
  return (
    <section aria-labelledby="beliefs-title" className="py-12 lg:py-18">
      <div className="container-larexa grid items-start gap-x-[7%] [overflow-wrap:anywhere] min-[901px]:grid-cols-[28%_1fr]">
        <div className="text-center min-[701px]:text-left min-[701px]:max-[901px]:grid min-[701px]:max-[901px]:grid-cols-[1fr_36%] min-[701px]:max-[901px]:items-center min-[701px]:max-[901px]:gap-x-[5%] min-[901px]:sticky min-[901px]:top-44">
          <div>
            <span className="block text-[14px] font-semibold tracking-wide uppercase text-primary-text">
              {beliefs.preTitle}
            </span>
            <h2 id="beliefs-title" className="font-alt text-balance text-[33px] min-[701px]:text-[clamp(42px,4vw,60px)] font-semibold leading-[1.08] my-3 min-[901px]:mb-6">
              {beliefs.title}
            </h2>
            <p className="m-0 text-[16px] leading-[1.55] text-pretty text-gray-700">
              Ключові істини нашого сповідання. Повне віровчення братства —{' '}
              <a
                href="https://www.chve.org.ua/doctrine/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block underline underline-offset-4"
              >
                на сайті УЦХВЄ
              </a>.
            </p>
          </div>
          <div className="mx-auto mt-5 max-w-[240px] text-primary-text min-[701px]:m-0 min-[701px]:max-w-none min-[901px]:mt-8">
            <ChurchIllustration />
          </div>
        </div>

        <ul role="list" className="grid min-[701px]:grid-cols-2 gap-x-[7%]">
          {beliefs.items.map((belief) => (
            <li key={belief._key} className="border-b border-primary-text/20 py-[25px] min-[901px]:nth-[-n+2]:pt-1">
              <h3 className="flex items-center gap-4 mb-3 text-[21px] font-bold leading-[1.2]">
                <span className="shrink-0 text-primary-text">
                  <BeliefSymbol path={getBeliefSymbol(belief._key, belief.iconKey).path} />
                </span>
                {belief.title}
              </h3>
              <p className="m-0 text-[15px] leading-[1.65] text-pretty text-gray-700">{belief.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
