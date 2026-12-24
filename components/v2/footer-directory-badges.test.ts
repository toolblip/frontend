import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Footer from './Footer';

const hosts = [
  'domainrating.lol', 'indiestore.co', 'webprojectlist.com',
  'braginpublic.com', 'norohunt.com', 'launchfinds.com', 'startupfinds.com',
  'startupscrolls.com', 'apptooling.com', 'launchstag.com',
  'bricklaun.ch', 'softwareontheweb.com', 'ontoplist.com', 'goodsaas.xyz', 'toolroots.com', 'indieascent.com',
  'launchboard.dev', 'amaze.directory', 'findgreatsites.com', 'listyourproject.com', 'golanz.com', 'devlanz.com',
  'shiplaun.ch', 'smolfind.com', 'smoltop.com', 'smolmaker.com', 'verifiedlaunches.com', 'trustedlaunches.com',
  'launchfeeds.com', 'findscove.com', 'thistools.app', 'zerorevenue.club', 'megalaun.ch', 'aitoolslist.tools',
  'softwarecomoservicio.com',
  'best.serp.co', 'directory.getseoo.com', 'fwfw.app', 'getlaunchpod.com', 'inuidea.com', 'scrappystartups.com', 'swipetolaunch.com', 'toolpilot.ai', 'toolquix.com', 'wtai.cc', 'aicavo.com', 'backlinkdirs.com', 'bestaitool.app', 'boringcashcow.com', 'firmsrated.com', 'mydirs.com', 'peerbear.io', 'startupproject.org', 'tooltrim.com', 'vibetoyou.com', 'indiepocket.com', 'launchgp.io', 'launchrove.com', 'launchwall.online', 'makerpocket.com', 'superlaunchai.com', 'tooldirectory.dev', 'toolsnap.ai', 'saatlas.com', 'ufind.best',
  'dirpilot.com', 'saasearch.io', 'adsly.io', 'confettisaas.com', 'francesaas.fr', 'indieshowcase.io', 'producthot.com', 'productwill.com', 'sameproduct.com', 'shipdirs.com', 'shipnlaunch.com', 'smollaunchpad.com', 'smollist.com', 'smolstartup.com', 'startupog.com', 'theonestartup.com', 'tooluck.org',
  'aitoolsaver.com', 'launchbuck.com', 'meshkore.com', 'nextbigproduct.com', 'primadirectory.it', 'rankcert.com', 'showmebest.ai', 'startuplist.ing', 'submitstartup.io', 'tooltrove.net', 'unique-listing.com',
  '101aitools.com', 'peeklaunch.com', 'launchdog.dev', 'launchbuff.com', 'shiporsleep.com',
];

describe('footer directory badges', () => {
  it('server-renders each directory once; the loop copy is cloned in the browser', () => {
    const html = renderToStaticMarkup(createElement(Footer));
    for (const host of hosts) {
      const links = html.match(new RegExp(`<a [^>]*href="https://(www\\.)?${host.replace('.', '\\.')}`, 'g')) ?? [];
      expect(links, host).toHaveLength(1);
    }
  });

  it('server-renders the Hype Star badge as a plain nofollow img', () => {
    const html = renderToStaticMarkup(createElement(Footer));
    expect(html).toContain('<a class="hypestar-badge hypestar-badge--auto" data-hypestar-theme="auto" href="https://hypestar.org/?utm_source=supporter_badge&amp;utm_medium=referral&amp;utm_campaign=hype_star_badge" target="_blank" rel="noopener nofollow"><img class="hypestar-badge__image" src="https://hypestar.org/badges/support-hype-star-auto-v2.svg" alt="Verified" width="140" height="24" loading="lazy" decoding="async"/></a>');
  });
});
