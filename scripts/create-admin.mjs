#!/usr/bin/env node
// Create the first admin account (or an additional one with --force).
// Usage:
//   npm run create-admin
//   MASAR_ADMIN_USERNAME=admin MASAR_ADMIN_NAME="اسم الأدمن" MASAR_ADMIN_PASSWORD='...' npm run create-admin
// v19: when DATABASE_URL is set the admin is created in Neon Postgres
// (same locked transaction as the Vercel function); otherwise the local
// data directory (MASAR_DATA_DIR or ./data) is used. On Vercel itself the
// /setup page is the easier route — see VERCEL-DEPLOY-AR.md.
import {createInterface} from 'node:readline';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {UserStore, authMessage} from '../src/auth.mjs';
import {PgStateBackend} from '../src/db.mjs';

const base = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = process.env.MASAR_DATA_DIR ? resolve(process.env.MASAR_DATA_DIR) : join(base, 'data');
const force = process.argv.includes('--force');
const useDb = Boolean(process.env.DATABASE_URL);
const store = useDb ? null : new UserStore(dataDir);

if (store && store.activeAdmins().length > 0 && !force) {
  console.error('يوجد حساب أدمن فعّال مسبقاً. لإنشاء أدمن إضافي شغّل: npm run create-admin -- --force');
  process.exit(1);
}

function ask(question, {hidden = false} = {}) {
  return new Promise((resolveAsk) => {
    const rl = createInterface({input: process.stdin, output: process.stdout});
    if (hidden && process.stdin.isTTY) {
      const onData = (char) => {
        if (['\n', '\r', ''].includes(String(char))) process.stdin.removeListener('data', onData);
        else process.stdout.write('\x1b[2K\x1b[200D' + question + '*'.repeat(rl.line.length));
      };
      process.stdin.on('data', onData);
    }
    rl.question(question, (answer) => { rl.close(); if (hidden) process.stdout.write('\n'); resolveAsk(answer.trim()); });
  });
}

let username = process.env.MASAR_ADMIN_USERNAME || '';
let name = process.env.MASAR_ADMIN_NAME || '';
let password = process.env.MASAR_ADMIN_PASSWORD || '';

if (!username || !name || !password) {
  if (!process.stdin.isTTY) {
    console.error('حدّد المتغيرات MASAR_ADMIN_USERNAME وMASAR_ADMIN_NAME وMASAR_ADMIN_PASSWORD، أو شغّل الأمر في طرفية تفاعلية.');
    process.exit(1);
  }
  console.log('إنشاء حساب الأدمن الأول لمسار الجامعي');
  if (!name) name = await ask('الاسم الكامل: ');
  if (!username) username = await ask('اسم المستخدم (أحرف إنجليزية صغيرة): ');
  if (!password) {
    password = await ask('كلمة المرور (10 أحرف على الأقل): ', {hidden: true});
    const confirm = await ask('تأكيد كلمة المرور: ', {hidden: true});
    if (password !== confirm) { console.error('كلمتا المرور غير متطابقتين.'); process.exit(1); }
  }
}

try {
  let user;
  if (useDb) {
    const backend = new PgStateBackend({connectionString: process.env.DATABASE_URL});
    user = await backend.withRequest(async (state) => {
      const dbStore = new UserStore(null, {initialData: state.docs.users});
      if (dbStore.activeAdmins().length > 0 && !force) {
        throw new Error('يوجد حساب أدمن فعّال مسبقاً. لإنشاء أدمن إضافي شغّل: npm run create-admin -- --force');
      }
      const created = dbStore.createUser(
        {name, username, role: 'admin', password, mustChangePassword: false},
        {id: null, username: 'system:cli'});
      dbStore.log('admin.bootstrap', {id: null, username: 'system:cli'}, created);
      state.docs.users = dbStore.data;
      return created;
    });
  } else {
    user = store.createUser(
      {name, username, role: 'admin', password, mustChangePassword: false},
      {id: null, username: 'system:cli'},
    );
    store.log('admin.bootstrap', {id: null, username: 'system:cli'}, user);
    store.save();
  }
  console.log(`تم إنشاء حساب الأدمن «${user.name}» باسم المستخدم: ${user.username}`);
  if (useDb) {
    console.log('سجّل الدخول من صفحة /login على موقعك في Vercel وستصل إلى لوحة التحكم /admin.');
  } else {
    console.log('شغّل الخادم بـ npm start ثم سجّل الدخول من صفحة /login وستصل إلى لوحة التحكم /admin.');
    console.log(`بيانات الحسابات محفوظة في: ${dataDir} — احفظها في مكان خاص ولا تنشرها.`);
  }
} catch (err) {
  console.error(`تعذّر إنشاء الحساب: ${err.message || authMessage(err.code)}`);
  process.exit(1);
}
