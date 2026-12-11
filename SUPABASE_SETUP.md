# إعداد Supabase

اتبع هذه الخطوات مرة واحدة لربط تطبيق المدرسة بقاعدة البيانات وتخزين الملفات.

## 1. إنشاء مشروع Supabase

1. افتح [supabase.com](https://supabase.com/) وأنشئ حساباً أو سجّل الدخول.
2. اختر **New project**، ثم حدّد المؤسسة، واسم المشروع، وكلمة مرور قاعدة البيانات، والمنطقة.
3. انتظر حتى يصبح المشروع جاهزاً.

## 2. نسخ رابط المشروع والمفتاح العام

1. من لوحة المشروع افتح **Project Settings → API** (أو **Data API**).
2. انسخ **Project URL** و **anon/public key**. استخدم المفتاح العام (قد يبدأ بـ `ey...` أو `sb_publishable_...`)، وليس `service_role` أو `secret`.
3. افتح `react-app/.env.local` واستبدل القيمتين:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```

4. احفظ الملف وأعد تشغيل خادم التطوير (`npm run dev`) إن كان يعمل. لا تضع مفتاح `service_role` في تطبيق المتصفح ولا تشاركه.

## 3. إنشاء مخزن الملفات (Bucket)

1. في لوحة المشروع افتح **Storage** ثم **New bucket**.
2. اكتب الاسم `lesson-assets`.
3. فعّل **Public bucket** حتى يتمكن عارض الدرس من عرض الصور والفيديو وملفات PDF والألعاب المرفوعة.
4. إذا قيّدت أنواع الملفات المسموحة، أضف `text/html` للألعاب، و`application/pdf` و`application/vnd.ms-powerpoint` و`application/vnd.openxmlformats-officedocument.presentationml.presentation` للعروض.
5. أنشئ الـ Bucket.

## 4. إنشاء جدول الدروس وسياسات الوصول

1. افتح **SQL Editor** ثم **New query**.
2. انسخ SQL التالي كاملاً والصقه، ثم اضغط **Run**:

   ```sql
   create table if not exists public.lessons (
     id text primary key,
     grade integer,
     subject text,
     title text,
     external_game_url text,
     external_game_urls text[] not null default '{}',
     video_urls text[] not null default '{}',
     worksheet_urls text[] not null default '{}',
     image_urls text[] not null default '{}',
     game_file_url text,
     presentation_url text,
     presentation_urls text[] not null default '{}',
     lesson_data jsonb,
     media jsonb,
     created_at timestamptz not null default now()
   );

   alter table public.lessons
     add column if not exists external_game_url text;

   alter table public.lessons
     add column if not exists external_game_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists video_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists worksheet_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists image_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists game_file_url text;

   alter table public.lessons
     add column if not exists presentation_url text;

   alter table public.lessons
     add column if not exists presentation_urls text[] not null default '{}';

   alter table public.lessons enable row level security;

   create policy "Public can read lessons"
     on public.lessons for select to anon using (true);
   create policy "Public can add lessons"
     on public.lessons for insert to anon with check (true);
   create policy "Public can edit lessons"
     on public.lessons for update to anon using (true) with check (true);
   create policy "Public can delete lessons"
     on public.lessons for delete to anon using (true);

   create policy "Public can upload lesson assets"
     on storage.objects for insert to anon
     with check (bucket_id = 'lesson-assets');
   ```

   يحفظ التطبيق الروابط المتعددة في `video_urls` و`worksheet_urls` و`external_game_urls` و`presentation_urls`، كما يحفظ الصور في `image_urls`. تبقى أعمدة الروابط المفردة لتوافق البيانات والإصدارات الأقدم. أما رابط ملف HTML فيحفظ في `game_file_url`. تعمل أوامر `ALTER TABLE` بأمان على الجداول الموجودة مسبقاً. تُعرض ملفات HTML داخل إطار معزول عن الصفحة.

   إذا كان الجدول وسياسات الوصول موجودة مسبقاً، نفّذ هذا التحديث وحده من **SQL Editor** لتجنب إعادة إنشاء السياسات:

   ```sql
   alter table public.lessons
     add column if not exists game_file_url text;

   alter table public.lessons
     add column if not exists external_game_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists video_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists worksheet_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists image_urls text[] not null default '{}';

   alter table public.lessons
     add column if not exists presentation_url text;

   alter table public.lessons
     add column if not exists presentation_urls text[] not null default '{}';
   ```

   إذا أعدت تشغيل الاستعلام بعد إنشائه بنجاح، قد تظهر رسالة أن السياسات موجودة مسبقاً؛ لا تنشئ نسخاً مكررة منها.

## 5. بدء الاستخدام

من مجلد `react-app` شغّل:

```sh
npm run dev
```

أضف درساً من لوحة التحكم للتحقق من ظهوره في قائمة الدروس. الدروس ووسائطها تحفظ في جدول `lessons`، والملفات المرفوعة تحفظ في Bucket `lesson-assets`. إذا بقيت قيم `.env.local` كـ Placeholders، يستخدم التطبيق `localStorage` في هذا المتصفح بدلاً من Supabase.

> **ملاحظة أمنية:** سياسات SQL أعلاه تسمح لأي زائر يملك المفتاح العام بقراءة الدروس وإضافتها وتعديلها وحذفها ورفع ملفات إلى الـ Bucket. هذا الإعداد مناسب للتجربة فقط. قبل نشر التطبيق للعامة، أضف تسجيل دخول وسياسات تقيّد عمليات الكتابة بالمستخدمين المصرّح لهم.
