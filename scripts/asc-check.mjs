// App Store Connect APIの接続テスト（読み取りのみ）。キーはGitHub Secretsから受け取る。
import crypto from 'node:crypto';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) { console.error('Secrets未設定: ASC_KEY_ID / ASC_ISSUER_ID / ASC_KEY_P8'); process.exit(1); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const header = b64u(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
const payload = b64u(JSON.stringify({ iss: ASC_ISSUER_ID, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' }));
const sig = crypto.sign('sha256', Buffer.from(`${header}.${payload}`), { key: ASC_KEY_P8.replace(/\\n/g, '\n'), dsaEncoding: 'ieee-p1363' });
const token = `${header}.${payload}.${b64u(sig)}`;
const res = await fetch('https://api.appstoreconnect.apple.com/v1/apps?limit=50', { headers: { Authorization: `Bearer ${token}` } });
const body = await res.json();
console.log('HTTP', res.status);
if (!res.ok) { console.log(JSON.stringify(body.errors ?? body).slice(0, 600)); process.exit(1); }
console.log(JSON.stringify((body.data ?? []).map((a) => ({ id: a.id, name: a.attributes.name, bundleId: a.attributes.bundleId })), null, 2));
