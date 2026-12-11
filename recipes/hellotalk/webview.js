function _interopRequireDefault(obj) {
  return obj && obj.__esModule ? obj : { default: obj };
}

const _path = _interopRequireDefault(require('path'));

module.exports = Ferdium => {
  window.addEventListener('ferdium-hellotalk-badge', event => {
    Ferdium.setBadge(event.detail.direct, event.detail.indirect);
  });

  Ferdium.injectJSUnsafe(_path.default.join(__dirname, 'badge.js'));

  Ferdium.loop(() => {
    window.dispatchEvent(new CustomEvent('ferdium-hellotalk-poll'));
  });

  Ferdium.injectCSS(_path.default.join(__dirname, 'service.css'));
};
