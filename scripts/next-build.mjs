// 次のビルド番号（App Store Connectの最新+1）を出力する。キーはGitHub Secretsから受け取る。
import crypto from 'node:crypto';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) { console.error('Secrets未設定: ASC_KEY_ID / ASC_ISSUER_ID / ASC_KEY_P8'); process.exit(1); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const header = b64u(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
const payload = b64u(JSON.stringify({ iss: ASC_ISSUER_ID, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' }));
const sig = crypto.sign('sha256', Buffer.from(`${header}.${payload}`), { key: ASC_KEY_P8.replace(/\\n/g, '\n'), dsaEncoding: 'ieee-p1363' });
const token = `${header}.${payload}.${b64u(sig)}`;
const api = async (p) => {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json();
  if (!r.ok) { console.error(JSON.stringify(j.errors ?? j).slice(0, 600)); process.exit(1); }
  return j.data;
};
const [app] = await api(`/v1/apps?filter[bundleId]=${process.env.BUNDLE_ID}`);
if (!app) { console.error('アプリが見つかりません: ' + process.env.BUNDLE_ID); process.exit(1); }
const builds = await api(`/v1/builds?filter[app]=${app.id}&limit=200&fields[builds]=version`);
console.log(Math.max(0, ...builds.map((b) => parseInt(b.attributes.version, 10) || 0)) + 1);
