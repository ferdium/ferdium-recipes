module.exports = Ferdium => {
  // clrd puts the open notification count in the tab title: "(3) Inbox: clrd".
  const getMessages = () => {
    const match = document.title.match(/^\((\d+)\)/);
    Ferdium.setBadge(match ? Ferdium.safeParseInt(match[1]) : 0);
  };

  Ferdium.loop(getMessages);
};
