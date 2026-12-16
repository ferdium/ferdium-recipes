function _interopRequireDefault(obj) {
  return obj && obj.__esModule ? obj : { default: obj };
}

const _path = _interopRequireDefault(require('path'));

// How often the unread counts are fetched from the REST API.
const API_POLL_INTERVAL_MS = 10_000;

// Direct: unread messages in direct chats + @user/@all/@here mentions.
// Indirect: other rooms with unread messages.
// Archived rooms, rooms hidden from the sidebar and rooms with
// "Hide unread status" enabled are skipped, like the sidebar does.
const countUnread = subscriptions => {
  let direct = 0;
  let indirect = 0;

  for (const sub of subscriptions) {
    if (sub.open === false || sub.archived || sub.hideUnreadStatus) {
      continue;
    }

    if (sub.t === 'd') {
      direct += sub.unread || 0;
    } else {
      direct += (sub.userMentions || 0) + (sub.groupMentions || 0);
      if (sub.alert || sub.unread) {
        indirect += 1;
      }
    }
  }

  return { direct, indirect };
};

const apiBase = () => {
  const config = window.__meteor_runtime_config__ || {};
  return `${config.ROOT_URL_PATH_PREFIX || ''}/api/v1`;
};

module.exports = Ferdium => {
  // Older Rocket.Chat versions put the unread count into the page title,
  // e.g. "(3) Rocket.Chat". Used only when the REST API is not available.
  const getMessagesFromTitle = () => {
    const title = document.querySelector('title');
    const matches = title ? title.textContent.match(/^\((\S*?)\)/) : null;

    if (matches) {
      const count = Ferdium.safeParseInt(matches[1], 10);
      if (count) {
        Ferdium.setBadge(count);
      } else {
        Ferdium.setBadge(0, 1);
      }
    } else {
      Ferdium.setBadge(0);
    }
  };

  let lastApiCall = 0;
  let apiBusy = false;

  // Recent Rocket.Chat versions no longer show the unread count in the page
  // title, so read it from the REST API with the session of the open tab.
  const getMessagesFromApi = async () => {
    const token = localStorage.getItem('Meteor.loginToken');
    const userId = localStorage.getItem('Meteor.userId');
    if (!token || !userId) {
      return false;
    }

    const response = await window.fetch(`${apiBase()}/subscriptions.get`, {
      headers: { 'X-Auth-Token': token, 'X-User-Id': userId },
    });
    if (!response.ok) {
      return false;
    }

    const { update = [] } = await response.json();
    const { direct, indirect } = countUnread(update);
    Ferdium.setBadge(direct, indirect);
    return true;
  };

  const getMessages = async () => {
    const now = Date.now();
    if (apiBusy || now - lastApiCall < API_POLL_INTERVAL_MS) {
      return;
    }
    lastApiCall = now;
    apiBusy = true;

    try {
      if (!(await getMessagesFromApi())) {
        getMessagesFromTitle();
      }
    } catch (error) {
      console.error('[rocketchat] failed to read unread counts', error);
      getMessagesFromTitle();
    } finally {
      apiBusy = false;
    }
  };

  Ferdium.loop(getMessages);

  Ferdium.injectCSS(_path.default.join(__dirname, 'service.css'));

  const getTeamIcon = function getTeamIcon() {
    const manifestElement = document.querySelector('link[rel="manifest"]');

    if (manifestElement === null) {
      return;
    }

    const manifestUrl = manifestElement.getAttribute('href');

    if (manifestUrl === null) {
      return;
    }

    const xmlhttp = new XMLHttpRequest();

    xmlhttp.addEventListener('readystatechange', function () {
      if (this.readyState !== 4 || this.status !== 200) {
        return;
      }

      const response = JSON.parse(this.responseText);

      if (response.icons.length > 0) {
        Ferdium.setAvatarImage(
          `${window.location.protocol}//${window.location.host}${response.icons[0].src}`,
        );
      }
    });

    xmlhttp.open('GET', manifestUrl, true);
    xmlhttp.send();
  };

  setTimeout(() => {
    getTeamIcon();
  }, 4000);
};
