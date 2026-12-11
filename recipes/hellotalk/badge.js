// The chat list is virtualized, so the counts are read from the Vue store
// instead of the DOM. `slient` is a typo in HelloTalk's own data.
const countUnread = state => {
  let direct = 0;
  let indirect = 0;

  for (const [id, chatInfo] of Object.entries(state.chatuserlist)) {
    const userInfo = state.userinfo[id];
    if (!userInfo) {
      continue;
    }

    const chat = { ...userInfo, ...chatInfo };
    const unread = (chat.unreadCnt || 0) + (chat.roamingUnreadCount || 0);
    if (unread === 0) {
      continue;
    }

    if (chat.slient || chat.silent) {
      indirect += 1;
    } else {
      direct += unread;
    }
  }

  return { direct, indirect };
};

window.addEventListener('ferdium-hellotalk-poll', () => {
  const store = document.querySelector('.mainWrapper')?.__vue__?.$store;

  window.dispatchEvent(
    new CustomEvent('ferdium-hellotalk-badge', {
      detail: store ? countUnread(store.state) : { direct: 0, indirect: 0 },
    }),
  );
});
