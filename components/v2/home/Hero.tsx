import Link from 'next/link';
import HeroToyOnView from './HeroToyOnView';
import SiteViewsBadge from './SiteViewsBadge';
import { IconArrow, IconShield, IconZap, IconGift } from '@/components/v2/icons';

export default function Hero({ toolCount }: { toolCount: number }) {
  return (
    <section className="tb-v2-hero">
      <div className="tb-v2-container">
        <div className="tb-v2-hero-grid">
          <div>
            <div className="tb-v2-hero-top">
              <SiteViewsBadge />
            </div>
            <div className="tb-v2-kicker">{toolCount} tools · free browser tools</div>
            <h1>
              The dev tools<br />
              you actually<br />
              <em>use every day.</em>
            </h1>
            <p className="tb-v2-hero-sub">
              JSON formatter, Base64, QR generator, word counter  -  rebuilt clean.
              These tools process your input in your browser. Just paste and go.
            </p>
            <div className="tb-v2-hero-cta">
              <Link href="/tools" className="tb-v2-btn tb-v2-btn-primary tb-v2-btn-lg">
                Browse all tools <IconArrow style={{ width: 16, height: 16 }} />
              </Link>
              <Link href="/submit-tool" className="tb-v2-btn tb-v2-btn-lg">
                Submit Your Tool
              </Link>
            </div>
            <div className="tb-v2-hero-chips">
              <span className="tb-v2-chip"><IconShield /> Local processing</span>
              <span className="tb-v2-chip"><IconZap /> Free browser tools</span>
              <span className="tb-v2-chip"><IconGift /> Ready to use</span>
            </div>
          </div>
          <div>
            <HeroToyOnView />
            <div className="tb-v2-hero-note">
              <span>Try it. Any tab is a real working tool.</span>
              <span>3 of {toolCount} shown</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
