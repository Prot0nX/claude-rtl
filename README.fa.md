<div dir="rtl">

# Claude RTL

[English](README.md) | **فارسی**

پشتیبانی راست‌به‌چپ برای متن فارسی (و عربی)، فونت‌های فارسی (متغیر و استاتیک، پیش‌فرض **وزیرمتن**) و فارسی‌سازی اختیاری رابط کاربری برای **برنامه‌ی دسکتاپ Claude در ویندوز** (هر دو نسخه‌ی Microsoft Store / MSIX و Standalone).

برنامه‌ی دسکتاپ Claude متن فارسیِ آمیخته با انگلیسی را درست نشان نمی‌دهد. خطی که با نام فایل یا لینک شروع شود به‌هم‌ریخته دیده می‌شود، بولت‌ها سمت اشتباه قرار می‌گیرند، حروف فارسی در تیترها جدا می‌شوند و عنوان‌های سایدبار چپ‌چین هستند. Claude RTL با تزریق یک اسکریپت و استایل بهینه، این مشکل‌ها را برطرف می‌کند و امکانات شخصی‌سازی گسترده‌ای هم در زمان نصب و هم به‌صورت زنده داخل برنامه در اختیار شما می‌گذارد.

> **غیررسمی است.** این پروژه هیچ ارتباطی با Anthropic ندارد و مورد تأیید آن هم نیست. فایل‌های برنامه‌ی نصب‌شده را تغییر می‌دهد (بخش [چطور کار می‌کند](#چطور-کار-می‌کند) را ببینید). مسئولیت استفاده با خودتان است، و هر وقت بخواهید می‌توانید تغییرات را برگردانید.

## امکانات

- **پلاگین مستقل + نگهبان خودکار آپدیت (نسخه ۳.۰ به بعد):** هسته‌ی فارسی‌ساز به‌صورت مستقل در `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js` نصب می‌شود و داخل کلود فقط یک لودر سبک قرار می‌گیرد. با **نگهبان خودکار آپدیت (`ClaudeRTL-AutoGuard`)**، پس از هر آپدیت خودکار Claude Desktop (چه Microsoft Store/MSIX و چه Standalone)، لودر بدون نیاز به نصب مجدد و بدون بستن اجباری کلودِ باز به‌صورت خودکار متصل می‌شود. تغییر فونت یا تنظیمات نیز بدون دستکاری مجدد فایل‌های کلود و بدون پنجره UAC انجام می‌گیرد.
- **پشتیبانی از فونت‌های استاتیک و متغیر (Variable Fonts):** وزیرمتن یا هر فونت فارسی نصب‌شده روی ویندوز (وزیرمتن، استعداد، ساحل، شبنم، دانا، یکان بخ و...) بدون افت وزن در تیترها و با اصلاح `letter-spacing` برای اتصال صحیح حروف فارسی.
- **جهت هوشمند برای هر پاراگراف، لیست، جدول و نقل‌قول:** پاراگراف فارسی راست‌به‌چپ و انگلیسی چپ‌به‌راست؛ پشتیبانی از پیشوند نام فایل، مسیر، لینک، شماره‌گذاری، چک‌باکس و ایموجی؛ تشخیص جدول با رأی‌گیری چند سلول (نه فقط سلول اول) و انتقال خط کنار `blockquote` به راست.
- **فارسی‌سازی اختیاری رابط کاربری Claude:** ترجمه‌ی بخش‌های ثابت رابط (سایدبار، دکمه‌های پیام، منوها، کادر گفتگو) به‌صورت کاملاً غیرتهاجمی و برگشت‌پذیر در لحظه.
- **ویزارد نصب تعاملی و ذخیره‌ی پروفایل:** در زمان نصب، فونت‌های فارسی سیستم خودکار شناسایی می‌شوند و می‌توانید پروفایل و تنظیمات دلخواهتان را انتخاب کنید. تنظیمات در `%APPDATA%\claude-rtl\config.json` ذخیره می‌شوند تا بعد از هر آپدیت Claude با یک `Enter` دوباره اعمال شوند.
- **پشتیبانی از همه‌ی نصب‌های ویندوز:** شناسایی خودکار Microsoft Store / MSIX، نصب مستقل Standalone (`%LOCALAPPDATA%\AnthropicClaude`) و مسیر سفارشی با `-ClaudePath`.
- **پنل تنظیمات مدرن و دسترس‌پذیر:** دسته‌بندی‌شده با ۴ پروفایل سریع (*استاندارد*، *فارسی کامل*، *مطالعه*، *کدنویسی*)، رنگ تاکیدی هماهنگ با Claude، حلقه‌ی فوکوس کیبورد، پیام خطای واضح، جابه‌جایی پنل شناور، زبان دوزبانه‌ی پنل (`فارسی / English`) و سازگاری کامل با `prefers-reduced-motion`.
- **کلیدهای میانبر سریع:**
  - **`Ctrl+Alt+Shift+S`**: باز کردن یا فوکوس روی پنل تنظیمات
  - **`Ctrl+Alt+Shift+R`**: روشن/خاموش سریع RTL در لحظه
  - **`Ctrl+Alt+Shift+D`**: کپی گزارش عیب‌یابی JSON در کلیپ‌بورد
- **نصب ایمن و برگشت‌پذیر:** پشتیبان‌گیری `*.fa-orig` و بازگردانی خودکار (Rollback) در صورت بروز خطا هنگام کپی فایل‌ها.

## پیش‌نیازها

| | |
|---|---|
| سیستم‌عامل | ویندوز ۱۰ یا ۱۱ |
| Claude | نسخه‌ی دسکتاپ (Microsoft Store / MSIX یا Standalone) |
| [Node.js](https://nodejs.org) | نسخه‌ی ۱۸ یا جدیدتر، در `PATH` |
| فونت | [وزیرمتن](https://github.com/rastikerdar/vazirmatn/releases) یا هر فونت فارسی نصب‌شده در ویندوز (فایل‌های `.ttf` ثابت یا متغیر) |
| دسترسی | Administrator فقط برای نصب MSIX در `WindowsApps` (نصب Standalone بدون نیاز به Admin انجام می‌شود) |

## نصب و شخصی‌سازی

۱. [Node.js](https://nodejs.org) و فونت فارسی دلخواه‌تان (مثل [وزیرمتن](https://github.com/rastikerdar/vazirmatn/releases)) را نصب کنید.

۲. این مخزن را دانلود کنید (**Code ← Download ZIP**) و از حالت فشرده خارج کنید.

### روش اول (پیشنهادی): نصب‌کننده‌ی گرافیکی (`install-gui.cmd`)

روی **`install-gui.cmd`** دوبار کلیک کنید (یا دستور `npm run gui` را اجرا کنید). یک پنجره‌ی گرافیکی مستقل، جمع‌وجور و دارای آیکن اختصاصی با تنظیم خودکار ارتفاع باز می‌شود:

![نصب‌کننده گرافیکی Claude RTL](docs/gui-installer-fa.png)

- **تشخیص خودکار محیط:** شناسایی نسخه‌ی Claude (Store / MSIX، نصب Standalone یا مسیر دستی `-ClaudePath`)، وضعیت پچ فعلی و در حال اجرا بودن برنامه
- **کاتالوگ ۸ فونت رایگان فارسی با نصب تک‌کلیکه:** شامل `Vazirmatn`، `Estedad`، `Shabnam`، `Sahel`، `Mikhak`، `Samim`، `Parastoo` و `Tanha` با دانلود و نصب مستقیم در ویندوز، همراه با تشخیص خودکار فونت‌های نصب‌شده (`Vazir`، `YekanBakh`، `B Yekan` و...)
- **پیش‌نمایش زنده‌ی کلاد و تب گزارش اجرا:** تغییر آنی فونت، فاصله خطوط، اندازه متن، جهت کادر تایپ، اعداد فارسی و فارسی‌سازی رابط کاربری، به همراه نمایشگر تب‌دار گزارش اجرا در پنل کناری
- **جریان ایمن پیش و پس از نصب:** هشدار و بستن ایمن فرآیندهای در حال اجرای Claude پیش از اعمال تغییرات، درخواست دسترسی Administrator فقط در صورت نیاز، پشتیبانی از **نصب و اعمال تغییرات**، **تست امن (Dry Run)**، **بازگردانی نسخه اصلی** و راهنمای اجرای Claude یا تست امن پس از اتمام نصب

### روش دوم: نصب متنی / ویزارد خط فرمان (`install.cmd`)

۳. روی **`install.cmd`** دوبار کلیک کنید.
   - در **نصب اول**، ویزارد تعاملی اجرا می‌شود: پروفایل پایه را انتخاب می‌کنید، فهرست فونت‌های فارسی نصب‌شده روی ویندوز را می‌بینید و گزینه‌هایی مثل فارسی‌سازی رابط، جهت کادر تایپ، اعداد فارسی (OpenType)، فونت کد سفارشی، فاصله خطوط و اندازه متن را تنظیم می‌کنید (زدن `Enter` در هر مرحله بهترین پیش‌فرض را انتخاب می‌کند).
   - در **اجراهای بعدی (پس از آپدیت Claude)**، پروفایل ذخیره‌شده‌ی شما پیدا می‌شود و با یک `Enter` سریعاً دوباره اعمال می‌شود.

### اجرا از PowerShell (با گزینه‌های کامل CLI)

</div>

```powershell
powershell -ExecutionPolicy Bypass -File .\Patch-ClaudeRTL.ps1
```

<div dir="rtl">

| گزینه | کار |
|---|---|
| `-Status` | نمایش وضعیت نصب Claude، وضعیت پچ، بکاپ‌ها، پروفایل و فونت‌های فارسی سیستم (بدون نیاز به Admin) |
| `-Preset <name>` | پروفایل پایه: `standard`، `full-fa`، `reading` یا `dev` |
| `-Font "Sahel"` | انتخاب فونت اصلی (پشتیبانی از فونت متغیر و استاتیک) |
| `-MonoFont "JetBrains Mono"` | انتخاب فونت سفارشی برای بلوک‌های کد |
| `-LocalizeUi` / `-NoLocalizeUi` | روشن یا خاموش کردن فارسی‌سازی رابط کاربری Claude |
| `-InputDir auto\|rtl\|ltr` | جهت کادر تایپ پیام |
| `-LineHeight 1.9` | فاصله‌ی خطوط (`1.2` تا `2.6`) |
| `-TextScale 100` | اندازه‌ی متن فارسی (`80` تا `140` درصد) |
| `-PersianDigits` / `-NoPersianDigits` | فعال یا غیرفعال کردن اعداد فارسی OpenType (`ss01`) بدون تغییر متن واقعی هنگام کپی |
| `-Mode content\|full` | `full` کل چیدمان صفحه را هم آینه می‌کند (آزمایشی) |
| `-Accent claude\|blue\|neutral` | رنگ تاکیدی پنل تنظیمات |
| `-PanelLang fa\|en` | زبان پنل تنظیمات |
| `-ClaudePath "<dir>"` | مشخص کردن مسیر دستی پوشه‌ی نصب Claude |
| `-ConfigFile "<path>"` | مسیر دلخواه فایل ذخیره پروفایل (پیش‌فرض: `%APPDATA%\claude-rtl\config.json`) |
| `-ResetProfile` | نادیده گرفتن پروفایل ذخیره‌شده‌ی قبلی |
| `-Interactive` | اجبار به اجرای ویزارد تعاملی |
| `-Silent` | نصب بی‌صدا بدون پرسش با تکیه بر پروفایل و پارامترها |
| `-DryRun` | ساخت تستی لودر و پلاگین در `%TEMP%` بدون تغییر فایل‌های برنامه و بدون نیاز به Admin |
| `-SyncPluginOnly` | به‌روزرسانی آنی پلاگین مستقل و پروفایل بدون بستن کلود و بدون نیاز به Admin |
| `-NoAutoGuard` | نصب بدون ثبت نگهبان خودکار آپدیت (`ClaudeRTL-AutoGuard`) |
| `-InstallGuard` / `-UninstallGuard` | ثبت یا حذف نگهبان خودکار آپدیت |
| `-RuntimeDir "<dir>"` | مسیر دلخواه نگهداری پلاگین مستقل (پیش‌فرض: `%LOCALAPPDATA%\claude-rtl`) |
| `-Restore` | حذف پلاگین و نگهبان و بازگردانی فایل‌های اصلی برنامه |
| `-NoRestart` | باز نکردن دوباره‌ی Claude پس از اتمام |

`install.cmd` همه‌ی آرگومان‌ها (حتی نام فونت‌های دارای فاصله مثل `install.cmd -Font "Yekan Bakh" -Preset full-fa -Silent`) را منتقل می‌کند.

## حذف

روی **`uninstall.cmd`** دوبار کلیک کنید، یا از PowerShell دستور زیر را اجرا کنید:

</div>

```powershell
powershell -ExecutionPolicy Bypass -File .\Patch-ClaudeRTL.ps1 -Restore
```

<div dir="rtl">

## تنظیمات زنده داخل Claude

<img src="docs/settings-panel.png" width="285" alt="پنل تنظیمات Claude RTL">

کارت «راست‌چین و فونت» در پنل کناری Claude Code قرار می‌گیرد (قابل جابه‌جایی و پنهان‌سازی از منوی راست‌کلیک *Show*) و با **`Ctrl+Alt+Shift+S`** در هر صفحه‌ای به‌صورت شناور (قابل درگ کردن، بستن با `Esc`) باز می‌شود.

| بخش | تنظیم‌ها |
|---|---|
| سریع و پروفایل‌ها | دکمه‌های پروفایل (`استاندارد`، `فارسی کامل`، `مطالعه`، `کدنویسی`)، سوییچ RTL، فونت سفارشی، فارسی‌سازی رابط Claude |
| تایپوگرافی و فونت | نام فونت (همراه فهرست فونت‌های فارسی سیستم)، نوع فونت (`خودکار/متغیر/استاتیک`)، فونت کد، فاصله خطوط، اندازه متن فارسی، فارسی داخل کد، اعداد فارسی OpenType، اصلاح اتصال حروف تیترها |
| جهت، چیدمان و پنل | فهرست و جدول راست‌به‌چپ، جهت کادر تایپ (`خودکار/راست/چپ`)، آینه کل صفحه، رنگ تاکیدی پنل، زبان پنل (`فارسی/English`) |

تنظیمات زنده در `localStorage` ذخیره می‌شوند و مقادیر پیش‌فرض پروفایل نصب‌شده را از بین نمی‌برند؛ دکمه‌ی **بازنشانی** همه چیز را به تنظیمات پروفایل زمان نصب برمی‌گرداند.

## چطور کار می‌کند

۱. **پلاگین مستقل و قابل‌پیکربندی.** ماژول‌های `src/payload/*.js` توسط [`tools/build-payload.js`](tools/build-payload.js) در یک پلاگین Pure-ASCII مونتاژ و در `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js` ذخیره می‌شوند؛ این پلاگین در اجرا تنظیمات را زنده از `%APPDATA%\claude-rtl\config.json` می‌خواند.
۲. **لودر حداقلی در نقطه ورود کلود.** [`tools/loader-template.js`](tools/loader-template.js) و [`tools/asar-inject.js`](tools/asar-inject.js) (`--main-loader`) یک لودر بسیار کوچک را به فایل ورودی اصلی برنامه (`package.json -> main`) اضافه می‌کنند که پلاگین مستقل را در دنیای ایزوله پنجره‌های کلود اجرا می‌کند (و باقی‌مانده‌های نسخه ۲ را پاک‌سازی می‌کند).
۳. **نگهبان خودکار آپدیت (`ClaudeRTL-AutoGuard`).** [`tools/guard-task.js`](tools/guard-task.js) یک Scheduled Task رویدادمحور روی رویداد آپدیت پکیج Claude (`EventID=400`) و ورود به سیستم ثبت می‌کند (برای MSIX در مسیر محافظت‌شده `%ProgramData%\claude-rtl\bin`) تا با هر آپدیت کلود بدون دخالت کاربر و بدون مزاحمت برای پنجره باز کلود، لودر به‌صورت خودکار متصل بماند.
۴. **یکپارچگی و نصب اتمیک.** [`tools/exe-hash.js`](tools/exe-hash.js) hash هدر `app.asar` را در `claude.exe` جایگزین می‌کند و [`Patch-ClaudeRTL.ps1`](Patch-ClaudeRTL.ps1) با پشتیبان `*.fa-orig` و Rollback خودکار نصب را انجام می‌دهد.

## توسعه و تست

</div>

```powershell
npm run build                                  # مونتاژ payload/claude-rtl.js از src/payload/
npm test                                       # اجرای همه‌ی تست‌های ابزارها و ماژول‌های RTL (بدون وابستگی)
.\Patch-ClaudeRTL.ps1 -Status                  # بررسی وضعیت نصب و پروفایل
.\Patch-ClaudeRTL.ps1 -DryRun -Silent          # ساخت تستی در %TEMP% بدون تغییر فایل‌ها
```

<div dir="rtl">

ساختار پروژه:

</div>

```
Patch-ClaudeRTL.ps1     install / wizard / status / restore script
install-gui.cmd         double-click desktop GUI installer launcher
install.cmd             double-click CLI wizard launcher (forwards quoted args)
uninstall.cmd           double-click restore
src/payload/            modular RTL, typography, UI localization, panel & rail sources
src/gui/                offline GUI installer frontend (HTML/CSS/JS + custom app icons)
payload/claude-rtl.js   built single-file pure-ASCII payload
tools/build-payload.js  zero-dependency payload assembler
tools/gui-installer.js  local HTTP server, font installer & isolated app launcher
tools/asar-inject.js    rewrites app.asar with the payload (supports ?optional targets)
tools/exe-hash.js       updates the asar hash inside claude.exe
tools/asar-util.js      asar hash, status & config validation helpers
test/                   npm test (gui.test.js + payload.test.js + tools.test.js)
docs/                   README images
.github/workflows/      release automation
```

<div dir="rtl">

همه‌ی فایل‌های `.ps1`، `.cmd`، `tools/*.js`، `src/payload/*.js` و `payload/claude-rtl.js` باید **فقط ASCII** باشند (حروف فارسی به شکل `\uXXXX` نوشته می‌شوند) تا PowerShell 5.1 بدون خطا آن‌ها را بخواند.

## مجوز

[MIT](LICENSE)

</div>
