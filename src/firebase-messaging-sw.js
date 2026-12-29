/* Shows push messages and opens the article on tap. The sender uses data-only messages. */
self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data.json().data || {}; } catch (e) {}
  event.waitUntil(self.registration.showNotification(d.title || 'PactDraft', {
    body: d.body || 'A new story is out.', icon: '/assets/icons/icon-192.png', badge: '/assets/icons/badge-96.png',
    image: d.image || undefined, tag: d.url || 'pactdraft', data: { url: d.url || '/' }
  }));
});
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = new URL((event.notification.data || {}).url || '/', self.location.origin).href;
  event.waitUntil(clients.openWindow(url));
});
