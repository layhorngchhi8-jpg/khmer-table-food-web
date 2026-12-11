// Live M3 security checks. Run with the API already listening: node scripts/security-check.mjs
const B = process.env.API_URL ?? 'http://localhost:3000';
let failed = 0;
const call = async (method, path, { token, body, origin } = {}) => {
  const r = await fetch(B + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(origin ? { Origin: origin } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json, headers: r.headers };
};
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + detail}`);
  if (!ok) failed++;
};

const login = (email, password) => call('POST', '/auth/login', { body: { email, password } });
const member = await login('lina@khmer-table.local', 'LinaDemo123!');
const admin = await login('admin-demo@khmer-table.local', 'AdminDemo123!');
check('member login 200 + token', member.status === 200 && !!member.json.accessToken, JSON.stringify(member.json));
check('admin login 200 + role ADMIN', admin.status === 200 && admin.json.user?.role === 'ADMIN', JSON.stringify(admin.json));
check('login response has no password hash', !JSON.stringify(member.json).toLowerCase().includes('hash'));
const mt = member.json.accessToken, at = admin.json.accessToken;

check('wrong password -> 401', (await login('lina@khmer-table.local', 'nope-nope-1')).status === 401);
check('unknown email -> 401', (await login('ghost@khmer-table.local', 'nope-nope-1')).status === 401);
check('login bad body -> 400', (await call('POST', '/auth/login', { body: { email: 'x' } })).status === 400);

const email = `check-${Date.now()}@example.com`;
const reg = await call('POST', '/auth/register', { body: { displayName: 'Checker', email, password: 'Checker123!' } });
check('register -> 201, role MEMBER', reg.status === 201 && reg.json.user?.role === 'MEMBER', JSON.stringify(reg.json));
check('duplicate register -> 409', (await call('POST', '/auth/register', { body: { displayName: 'Checker', email, password: 'Checker123!' } })).status === 409);
check('register cannot self-assign ADMIN (400)', (await call('POST', '/auth/register', { body: { displayName: 'Evil', email: `e${Date.now()}@example.com`, password: 'Checker123!', role: 'ADMIN' } })).status === 400);
check('register short password -> 400', (await call('POST', '/auth/register', { body: { displayName: 'Checker', email: 'a@b.co', password: 'short' } })).status === 400);

check('favorites without token -> 401', (await call('GET', '/users/me/favorites')).status === 401);
check('favorites with garbage token -> 401', (await call('GET', '/users/me/favorites', { token: 'abc.def.ghi' })).status === 401);
check('review without token -> 401', (await call('POST', '/recipes/x/reviews', { body: { rating: 5, comment: 'long enough' } })).status === 401);

const recipes = (await call('GET', '/recipes')).json;
const rid = recipes[0].id;
check('public recipes list 200', recipes.length > 0);
check('SQL-injection style search returns 200 and no crash', (await call('GET', `/recipes?search=${encodeURIComponent("' OR 1=1; DROP TABLE \"Recipe\";--")}`)).status === 200);
check('recipes still exist after injection attempt', (await call('GET', '/recipes')).json.length === recipes.length);

check('member saves favorite 200', (await call('PUT', '/users/me/favorites', { token: mt, body: { recipeIds: [rid] } })).status === 200);
const bad = await call('POST', `/recipes/${rid}/reviews`, { token: mt, body: { rating: 9, comment: 'x' } });
check('invalid review -> 400', bad.status === 400, JSON.stringify(bad.json));
const spoof = await call('POST', `/recipes/${rid}/reviews`, { token: mt, body: { rating: 5, comment: 'Spoof attempt here', userId: 'admin-demo' } });
check('spoofed userId in body rejected (400)', spoof.status === 400, JSON.stringify(spoof.json));
const rev = await call('POST', `/recipes/${rid}/reviews`, { token: mt, body: { rating: 5, comment: '<script>alert(1)</script> tasty' } });
check('valid review -> 201', rev.status === 201, JSON.stringify(rev.json));
check('review owner is token user', rev.json.userName === 'Lina', JSON.stringify(rev.json));

const other = reg.json.accessToken;
const del403 = await call('DELETE', `/reviews/${rev.json.id}`, { token: other });
check("other member deleting someone's review -> 403", del403.status === 403, `${del403.status}`);
const own = await call('DELETE', `/reviews/${rev.json.id}`, { token: mt });
check('owner deletes own review 200/204', own.status === 200 || own.status === 204, `${own.status}`);
const rev2 = await call('POST', `/recipes/${rid}/reviews`, { token: mt, body: { rating: 4, comment: 'Moderation test review' } });
const adm = await call('DELETE', `/reviews/${rev2.json.id}`, { token: at });
check('admin moderates (deletes) any review', adm.status === 200 || adm.status === 204, `${adm.status}`);
check('delete missing review -> 404', (await call('DELETE', '/reviews/does-not-exist', { token: at })).status === 404);

const img = 'https://example.com/a.jpg';
check('member PATCH image -> 403', (await call('PATCH', `/recipes/${rid}/image`, { token: mt, body: { image: img } })).status === 403);
check('no-token PATCH image -> 401', (await call('PATCH', `/recipes/${rid}/image`, { body: { image: img } })).status === 401);
check('admin PATCH invalid image -> 400', (await call('PATCH', `/recipes/${rid}/image`, { token: at, body: { image: 'javascript:alert(1)' } })).status === 400);
const original = recipes[0].image;
check('admin PATCH valid image 200', (await call('PATCH', `/recipes/${rid}/image`, { token: at, body: { image: original } })).status === 200);

const good = await call('GET', '/recipes', { origin: 'http://localhost:5173' });
const evil = await call('GET', '/recipes', { origin: 'http://evil.example' });
check('CORS allows web origin', good.headers.get('access-control-allow-origin') === 'http://localhost:5173');
check('CORS does not allow other origin', evil.headers.get('access-control-allow-origin') !== 'http://evil.example' && evil.headers.get('access-control-allow-origin') !== '*');

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
