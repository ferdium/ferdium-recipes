function instrumenEnvironment(webview) {
  webview.executeJavaScript(`
    (function() {
        if(window.electron) {
            return;
         }
        
        window.electron = { };
    })();
  `);

  webview.executeJavaScript(`
    (function() {
        if (window.ferdiumTelegramNotify || !window.ServiceWorker) {
            return;
        }
        window.ferdiumTelegramNotify = true;

        const postMessage = ServiceWorker.prototype.postMessage;
        ServiceWorker.prototype.postMessage = function (message, ...rest) {
            if (message?.type !== 'showMessageNotification') {
                return postMessage.call(this, message, ...rest);
            }
            const { payload } = message;
            const notification = new Notification(payload.title, {
                body: payload.body,
                icon: payload.icon,
                silent: payload.isSilent,
            });
            notification.onclick = () => {
                navigator.serviceWorker.dispatchEvent(new MessageEvent('message', {
                    data: {
                        type: 'openPushNotification',
                        payload: { ...payload, id: crypto.randomUUID(), clickedAt: Date.now() },
                    },
                }));
            };
        };
    })();
  `);
}
module.exports = Ferdium =>
  class Telegram extends Ferdium {
    // https://www.electronjs.org/docs/latest/api/webview-tag/#dom-events
    get events() {
      return {
        'load-commit': 'loadCommit',
      };
    }

    loadCommit(event) {
      instrumenEnvironment(event.target);
    }
  };
