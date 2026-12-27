// 알림 신호를 받으면 사이트에서 글을 가져와 보여준다
const SITE = 'https://script.google.com/macros/s/AKfycbw8zm6MP3oR-4D04gBURP_ZzCpcJj13pjoi3xygWi-MqQmQRyY24Bs2QhzUUf1ESmoqTA/exec';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
async function messages() {
  const sub = await self.registration.pushManager.getSubscription();
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint));
  const id = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
  try { return await (await fetch(`${SITE}?push=${id}`, { signal: stop.signal })).json(); } finally { clearTimeout(t); }
}
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let list = [];
  try { list = await messages(); } catch (err) {}
  if (!Array.isArray(list) || !list.length) list = [{ tag: 'new', title: '태국 단기선교', body: '새 소식이 있어요. 눌러서 확인해주세요.' }];
  for (const m of list) await self.registration.showNotification(m.title, { body: m.body, tag: m.tag, icon: 'icon192.png', badge: 'icon192.png', lang: 'ko' });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('./?go')); });
