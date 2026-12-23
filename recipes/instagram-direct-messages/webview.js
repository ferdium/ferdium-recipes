function _interopRequireDefault(obj) {
  return obj && obj.__esModule ? obj : { default: obj };
}

const _path = _interopRequireDefault(require('path'));

const INBOX_PATH = '/direct/inbox/';
const HIDDEN_RAIL = 'data-ferdium-hidden-rail';
const RAIL_OFFSET = 'data-ferdium-rail-offset';

const findInboxLink = () => document.querySelector('a[href^="/direct/inbox"]');

const findNavigationRail = inboxLink => {
  let rail;
  for (
    let element = inboxLink;
    element && element !== document.body;
    element = element.parentElement
  ) {
    const { width, height } = element.getBoundingClientRect();
    if (width > 0 && width <= 120 && height >= window.innerHeight * 0.9) {
      rail = element;
    }
  }
  return rail;
};

const findRailOffset = railWidth => {
  const start =
    document.querySelector('main [role="navigation"]') ??
    document.querySelector('main');
  for (
    let element = start;
    element && element !== document.body;
    element = element.parentElement
  ) {
    if (getComputedStyle(element).paddingLeft === `${railWidth}px`) {
      return element;
    }
  }
  return null;
};

const showNavigationRail = () => {
  for (const element of document.querySelectorAll(
    `[${HIDDEN_RAIL}], [${RAIL_OFFSET}]`,
  )) {
    element.removeAttribute(HIDDEN_RAIL);
    element.removeAttribute(RAIL_OFFSET);
  }
};

const hideNavigationRail = inboxLink => {
  let rail = document.querySelector(`[${HIDDEN_RAIL}]`);
  if (!rail) {
    rail = findNavigationRail(inboxLink);
    if (!rail) {
      return;
    }
    rail.setAttribute(HIDDEN_RAIL, String(rail.getBoundingClientRect().width));
  }
  if (!document.querySelector(`[${RAIL_OFFSET}]`)) {
    findRailOffset(rail.getAttribute(HIDDEN_RAIL))?.setAttribute(
      RAIL_OFFSET,
      '',
    );
  }
};

const countUnreadMessages = inboxLink => {
  if (!inboxLink) {
    return 0;
  }
  const linkWithoutIcon = inboxLink.cloneNode(true);
  for (const icon of linkWithoutIcon.querySelectorAll('svg')) {
    icon.remove();
  }
  const unreadBadge = linkWithoutIcon.textContent.match(/\d+/);
  return unreadBadge ? Number.parseInt(unreadBadge[0], 10) : 0;
};

const updateNavigationRail = () => {
  const inboxLink = findInboxLink();
  if (location.pathname.startsWith('/direct/') && inboxLink) {
    hideNavigationRail(inboxLink);
  } else {
    showNavigationRail();
  }
};

const updateNavigationRailBeforePaint = () => {
  new MutationObserver(updateNavigationRail).observe(document, {
    childList: true,
    subtree: true,
  });
};

module.exports = Ferdium => {
  const loopFunc = () => {
    if (location.pathname === '/') {
      location.assign(INBOX_PATH);
      return;
    }

    updateNavigationRail();
    Ferdium.setBadge(countUnreadMessages(findInboxLink()));
  };

  Ferdium.injectCSS(_path.default.join(__dirname, 'service.css'));
  updateNavigationRail();
  updateNavigationRailBeforePaint();

  Ferdium.loop(loopFunc);
};
