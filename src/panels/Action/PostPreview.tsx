// ─────────────────────────────────────────────────────────────
// POST PREVIEW: a wireframe of the post being composed. It redraws
// as the player changes the content type, outfit, pose, location
// and caption tone, and shows whether the post matches today's
// trend. Real art comes from the character rig later (SD 2.14).
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import type { ContentDef } from '../../data/actions';
import { findClothing } from '../../data/clothing';
import { findBrand, findOffer } from '../../data/creators';
import { findLocation, type LocationId } from '../../data/locations';
import type { TrendCompat } from '../../game/performance';
import { outfitStyle } from '../../game/selectors';
import type { ComposerOptions } from '../../game/types';
import { tx } from '../../text/language';

/** Placeholder captions by tone (the caption itself is OPEN). */
const CAPTIONS = { wholesome: tx('grateful for every one of you ✨', 'makasih buat kalian semua ✨'), neutral: tx('today\'s look', 'ootd hari ini'), spicy: tx('not everyone can pull this off 💅', 'nggak semua orang bisa pake ini 💅') } as const;

type Props = { content: ContentDef; options: ComposerOptions; match: TrendCompat };

export function PostPreview({ content, options, match }: Props) {
  const state = useGameState();
  const style = outfitStyle(state);
  const pieces = Object.values(state.wardrobe.equipped).filter(Boolean).map((id) => findClothing(id!)?.name);
  const offer = options.offerId ? findOffer(options.offerId) : undefined;
  const isVideo = Boolean(content.views);
  const pose = options.pose;
  const caption = offer && (content.id === 'gifted' || content.id === 'brand-deal') ? `Thank you ${findBrand(offer.brandId)?.name}! 💖` : CAPTIONS[options.tone];

  return (
    <figure className="preview" aria-label={tx('Post preview', 'Pratinjau post')}>
      <div className={`preview__frame preview__frame--${options.location}`}>
        <Backdrop location={options.location} />
        <span className="preview__loc">{findLocation(options.location).name}</span>
        <span className="preview__type">
          {content.id === 'livestream' ? '● LIVE' : isVideo ? '▶ Video' : content.name}
        </span>
        <span className="preview__figure" title={pieces.join(' · ')}>
          <Figure pose={options.pose} />
          <span className="preview__outfit">{style ? `#${style}` : tx('no outfit', 'tanpa outfit')}</span>
          <span className="preview__pose">{pose}</span>
        </span>
        <span className={`preview__trend ${match.rides ? 'is-match' : ''}`} title={match.rides ? tx('Matches the trend', 'Cocok dengan tren') : tx('Not on trend', 'Tidak ikut tren')}>
          #{state.trend.tag} {match.rides ? '✓' : '✗'}
        </span>
      </div>
      <figcaption className="preview__caption">
        <strong>{state.player.handle}</strong> {caption}
        {match.rides && <span className="post__tag"> #{state.trend.tag}</span>}
        {offer && <span className="post__tag"> #ad</span>}
      </figcaption>
    </figure>
  );
}

/** A stick figure in one of the rig's poses (placeholder). */
function Figure({ pose }: { pose: string }) {
  const arms: Record<string, string> = {
    Stand: 'M20 26 L11 44 M20 26 L29 44',
    Wave: 'M20 26 L11 44 M20 26 L31 8',
    Hips: 'M20 26 L10 35 L17 42 M20 26 L30 35 L23 42',
    Phone: 'M20 26 L11 44 M20 26 L30 30 L25 15',
    Sit: 'M20 26 L11 44 M20 26 L29 44',
  };
  const legs = pose === 'Sit' ? 'M20 48 L33 48 L33 72 M20 48 L30 52 L30 74' : 'M20 48 L13 74 M20 48 L27 74';
  return (
    <svg viewBox="0 0 40 80" className="preview__svg" aria-label={`Pose: ${pose}`} role="img">
      <circle cx="20" cy="12" r="7" />
      <path d={`M20 19 L20 48 ${arms[pose] ?? arms.Stand} ${legs}`} />
      {pose === 'Phone' && <rect x="22" y="9" width="6" height="9" rx="1" />}
      {pose === 'Sit' && <path d="M15 52 H38" strokeDasharray="2 2" />}
    </svg>
  );
}

/** Simple placeholder backdrops so locations read at a glance. */
function Backdrop({ location }: { location: LocationId }) {
  return (
    <svg className="preview__bg" viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true">
      {location === 'home' && <path d="M0 60 H120 M80 15 H105 V40 H80 Z" />}
      {location === 'park' && <path d="M0 66 H120 M15 66 V45 M15 40 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M100 66 V50 M100 45 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />}
      {location === 'thrift' && <path d="M0 62 H120 M8 20 H45 M14 20 V48 M22 20 V44 M30 20 V50 M38 20 V46 M80 20 H112 M86 20 V46 M96 20 V50 M106 20 V44" />}
      {location === 'street' && <path d="M0 68 H120 M5 68 V25 H25 V68 M28 68 V12 H48 V68 M85 68 V20 H105 V68 M108 68 V35 H120" />}
      {location === 'landmark' && <path d="M0 70 H120 M95 70 L102 10 L109 70 M98 45 H106 M8 70 V50 H30 V70" />}
    </svg>
  );
}
