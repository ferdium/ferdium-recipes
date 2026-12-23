function _interopRequireDefault(obj) {
  return obj && obj.__esModule ? obj : { default: obj };
}

const _path = _interopRequireDefault(require("path"));

module.exports = (Ferdium) => {
  const getMessages = () => {
    let directCount = 0;

    const inboxes = document.querySelectorAll(
      "[data-mailbox-row] span:nth-child(3)",
    );
    if (inboxes.length > 0) {
      directCount = parseInt(inboxes[0].textContent);
    }
    Ferdium.setBadge(directCount);
  };

  Ferdium.loop(getMessages);

  Ferdium.injectCSS(_path.default.join(__dirname, "service.css"));
};
