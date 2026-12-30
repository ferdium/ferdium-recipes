const SLACK_APP_HOST = 'app.slack.com';

// Return the in-app URL for links that should open in the Slack webview,
// or null for links that should keep their default behaviour.
const getSlackWebUrl = raw => {
  let rawUrl = '';

  if (raw instanceof URL) {
    rawUrl = raw.href;
  } else if (typeof raw === 'string') {
    rawUrl = raw.trim();
  }

  if (!rawUrl) {
    return null;
  }

  let url;

  try {
    url = new URL(rawUrl, window.location.href);
  } catch {
    return null;
  }

  if (url.protocol === 'slack:') {
    if (url.hostname === 'channel') {
      const team = url.searchParams.get('team');
      const channel = url.searchParams.get('id');

      if (team && channel) {
        return `https://${SLACK_APP_HOST}/client/${team}/${channel}`;
      }
    }

    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return null;
  }

  if (url.hostname === SLACK_APP_HOST) {
    return /^\/(client|workspace-signin)(\/|$)/.test(url.pathname)
      ? url.href
      : null;
  }

  if (
    url.hostname === 'slack.com' &&
    /^\/app_redirect\/?$/.test(url.pathname)
  ) {
    return url.href;
  }

  // Workspace channels and permalinks, e.g.
  // https://example.slack.com/archives/C0123456789/p1700000000000000
  // /archives/ shows an "open in the Slack app" page, while /messages/ opens
  // the message in the web client.
  if (
    url.hostname.endsWith('.slack.com') &&
    /^\/(archives|messages)\//.test(url.pathname)
  ) {
    url.pathname = url.pathname.replace(/^\/archives\//, '/messages/');
    return url.href;
  }

  // Signing in to another workspace from a workspace subdomain.
  if (
    url.hostname.endsWith('.slack.com') &&
    url.pathname.startsWith('/ssb/redirect')
  ) {
    return url.href;
  }

  return null;
};

// Slack opens links from messages, search results and the sidebar with
// target="_blank" or window.open(). Open links to Slack channels in this
// webview instead of handing them to the external browser.
const openSlackLink = raw => {
  const destination = getSlackWebUrl(raw);

  if (!destination) {
    return false;
  }

  window.location.assign(destination);
  return true;
};

const originalOpen = window.open;

window.open = function (url) {
  if (openSlackLink(url)) {
    return null;
  }

  return Reflect.apply(originalOpen, window, arguments);
};

const handleSlackLink = event => {
  if (event.button !== 0 && event.button !== 1) {
    return;
  }

  const link = event.target?.closest?.('a[href]');
  if (!link) {
    return;
  }

  const target = link.getAttribute('target') || '';
  const opensNewWindow =
    (target && target !== '_self') || event.type === 'auxclick';

  if (!opensNewWindow) {
    return;
  }

  const href = link.getAttribute('href');
  const destination = href ? getSlackWebUrl(href) : null;

  if (!destination) {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.assign(destination);
};

document.addEventListener('click', handleSlackLink, true);
document.addEventListener('auxclick', handleSlackLink, true);
