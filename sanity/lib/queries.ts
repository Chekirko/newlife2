import { defineQuery } from 'next-sanity'

// ============================================
// SHARED QUERIES
// Used on multiple pages — keep centralized
// ============================================

/** Five latest linked articles for the homepage and its Studio preview. */
export const NEWS_QUERY = defineQuery(`
  *[_type == "news" && slug.current != "" && defined(slug.current) && defined(title) && defined(publishedAt)]
    | order(publishedAt desc, _id asc)[0...5] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    mainCategory,
    "ministry": ministries[0]->title,
    text,
    "image": select(defined(image.asset->url) => image)
  }
`)

/** Site-wide settings singleton (church NAP, schedule, socials, OG defaults)
 *  Used on: layout (header + footer), homepage (JSON-LD), contact page
 *  Read through `getSiteSettings()` in `lib/site-settings.ts`, which falls
 *  back to `lib/church.ts` for any empty field.
 */
export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings"][0]{
    name,
    legalName,
    city,
    email,
    phone,
    phoneDisplay,
    address,
    geo,
    social[]{ platform, url, label },
    services[]{ label, day, time, endTime, endsNextDay },
    liveStream{ channelId, label },
    defaultDescription
  }
`)

/** Page heroes singleton (editable hero background images for section pages)
 *  Used on: /news + /news/[slug] (newsHero), /events + /events/[slug] (eventsHero).
 *  Read through `getPageHeroes()` in `lib/page-heroes.ts`, which falls back to
 *  the static `/public/images` files when a field is empty.
 */
export const PAGE_HEROES_QUERY = defineQuery(`
  *[_type == "pageHeroes"][0]{
    "newsHero": select(defined(newsHero.asset->url) => newsHero),
    "eventsHero": select(defined(eventsHero.asset->url) => eventsHero),
    "ministriesHero": select(defined(ministriesHero.asset->url) => ministriesHero),
    teamHero,
    historyHero,
    contactHero,
    aboutHero,
    "mediaHero": select(defined(mediaHero.asset->url) => mediaHero),
    privacyHero
  }
`)

/** Editable homepage singleton. */
export const HOMEPAGE_QUERY = defineQuery(`
  *[_type == "homepage"][0]{
    servicePoster{ preTitle, title, visitLabel, mapLabel, emptyMessage, contactLabel },
    newsMagazine{ preTitle, title, archiveLabel },
    ourVision{
      ...,
      "mainPhoto": select(defined(mainPhoto.asset->_id) => mainPhoto),
      "detailPhoto": select(defined(detailPhoto.asset->_id) => detailPhoto)
    },
    pastorGreeting{
      ...,
      "photo": select(defined(photo.asset->_id) => photo)
    },
    "greetingProfile": select(
      pastorGreeting.authorMode == "none" => null,
      pastorGreeting.authorMode in ["member", "custom"] => pastorGreeting.member->,
      *[_type == "teamMember" && title == "Старший пастор" && !("honorary" in category)]
        | order(order asc, _id asc)[0]
    ){
      name, title, "slug": slug.current,
      "photo": select(defined(photo.asset->_id) => photo)
    },
    featuredSermon->{
      _id, title, category, youtubeUrl, scripture, description, date, speaker, tags,
      "image": select(defined(image.asset->url) => image)
    },
    hero{
      preTitle, title, subtitle, buttonText, secondaryButtonText,
      "image": select(defined(image.asset->_id) => image)
    },
    testimonials[]{
      quote,
      name,
      position,
      rating,
      avatar
    },
    faq[]{
      question,
      answer
    },
    communityLife[]{
      _key,
      title,
      description,
      secondTitle,
      secondDescription,
      "image": select(defined(image.asset->_id) => image)
    }
  }
`)

/** About page singleton (editable /about content — headings + content).
 *  Used on: /about. Read through `getAboutPage()` in `lib/about.ts`, which
 *  merges CMS values over `ABOUT_FALLBACK` (lib/about-data.ts) field-by-field.
 *  Stats numbers come from the homepage singleton — only headings live here.
 */
export const ABOUT_PAGE_QUERY = defineQuery(`
  *[_type == "aboutPage"][0]{
    heroTitle,
    whoPreTitle,
    whoHeading,
    denomination,
    missionLabel,
    mission,
    historyPreTitle,
    historyTitle,
    historyParagraphs,
    beliefsPreTitle,
    beliefsTitle,
    beliefs[]{ _key, iconKey, title, text },
    valuesPreTitle,
    valuesTitle,
    valuesDescription,
    values[]{ iconKey, title, text, featured },
    expectPreTitle,
    expectTitle,
    expectDescription,
    whatToExpect[]{ icon, title, text },
    expectCtaText,
    leadershipPreTitle,
    leadershipTitle,
    leadershipIntro,
    leadershipCtaText,
    statsPreTitle,
    statsTitle,
    statsDescription,
    stats[]{ value, label },
    ctaTitle,
    ctaText,
    ctaPrimaryText,
    ctaSecondaryText
  }
`)
