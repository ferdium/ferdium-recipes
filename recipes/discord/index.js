module.exports = Ferdium =>
  class Discord extends Ferdium {
    overrideUserAgent() {
      return (
        window.navigator.userAgent
          .replace('(KHTML, like Gecko)', '(KHTML, like Gecko) discord/0.0.250')
          .replace('Electron', 'Discord')
          .replace('Ferdium', 'Discord')
          .replace('Apple Mac OS X', 'Intel Mac OS X')
          .replace('Apple macOS', 'Intel Mac OS X')
          // Discord's Cloudflare returns 403 (code 40333) for the generic
          // "X11; Linux" user agent; one with a distro token is accepted.
          .replace(/\bLinux\b/, 'Ubuntu; Linux')
      );
    }
  };
