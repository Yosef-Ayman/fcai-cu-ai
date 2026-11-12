# دليل كتابة المحتوى: FCAI-CU AI

موقع مذاكرة لطلبة FCAI-CU AI (محاضرات، مراجعات، امتحانات سابقة).
المحتوى كله **ملفات `.mdx`** جوه الريبو، ومفيش داتا بيز.
الموقع بيتولّد من الملفات دي أوتوماتيك، فإنت **بتكتب محتوى بس ومش بتلمس كود**.

## إيه اللي اتعمل

- **Stack:** Next.js 16 (App Router) + Tailwind v4 + shadcn/ui + next-themes (dark/light).
- **كل محاضرة = ملف `.mdx` واحد.** الصفحة والـ URL بيتعملوا من مكان الملف.
- **صفحة Home** بتعرض كل المواد والمحاضرات أوتوماتيك. **صفحة المادة** `/<course>` بتعرض محاضراتها.
- **صفحة المحاضرة** ليها layout خاص:
  - Topics nav على الشمال بيتولّد من العناوين `##` و`###` (وبيعلّم الجزء اللي إنت واقف عليه).
  - على الموبايل بيظهر زرار بيفتح الـ Topics.
  - كل عنوان ليه `#id` (لينك مباشر للجزء).
  - **كويز** بيظهر في آخر المحاضرة لو كتبته.
- Google Analytics شغال في الـ production بس. SEO (title/description) بيتاخد من الـ frontmatter.

## مين بيشتغل على إيه

- كل واحد مسؤول عن **مواد/محاضرات محددة**، ومحدش يلمس محتوى التاني.
- لو اتنين على نفس المادة: قسّموا بأرقام المحاضرات (واحد 1-5 والتاني 6-10).
- **ملفات الكود المشتركة بيعدّلها Yosef بس.** لو عايز تغيير فيها، اطلبه منه أو افتح PR صغير:
  `app/**`, `components/**`, `lib/**`, `next.config.ts`, `package.json`, `.env*`

## هيكل الفولدرات

````
content/
  <course>/                 ← حروف صغيرة إنجليزي بشرطات: tfml, nlp, computer-vision
    lectures/
      1.mdx                 ← بيطلع على /<course>/lecture/1
      2.mdx
public/
  <course>/
    lecture-1/              ← صور وSVG المحاضرة 1
      bell-curve.svg
````

**أسماء الفولدرات والملفات:** `a-z` و`0-9` وشرطات بس. من غير مسافات ولا حروف كبيرة ولا عربي، وإلا الصفحة بتدي 404.
أسماء المحاضرات أرقام (`1.mdx` مش `lecture-one.mdx`) عشان الترتيب يطلع صح.

## تكتب محاضرة جديدة

1. اعمل branch جديد: `git checkout -b feat/<اسمك>-<المادة>`
2. اعمل الملف `content/<course>/lectures/<رقم>.mdx` (والفولدر لو مش موجود).
3. انسخ القالب تحت واكتب.
4. شغّل `npm run dev` وافتح `http://localhost:3000/<course>/lecture/<رقم>` وراجع الشكل.
5. شغّل `npm run build` قبل الـ PR. لو في غلطة في الملف بتظهر هنا.
6. ادفع وافتح PR.

### القالب

````mdx
---
title: "Lecture 1: Introduction to Machine Learning"
description: "One or two sentences about what this lecture covers."
quiz:
  - q: "If c(x) is discrete and finite, the task is called:"
    options: ["Regression", "Classification", "Clustering"]
    answer: 2
    explain: "Discrete and finite outputs mean classification."
---

## First Topic

Normal text with **bold** and `inline code`.

- point one
- point two

### A Sub-topic

More text.

## Second Topic

| Method | Output |
| ------ | ------ |
| Classification | discrete |
| Regression | continuous |
````

## الـ frontmatter (الجزء اللي بين `---`)

- `title`: **مطلوب**. ده عنوان الصفحة، فمتكتبش `# عنوان` في المحتوى.
- `description`: جملة أو اتنين. بيظهر في جوجل وفي صفحة المادة، فاكتبه.
- `quiz`: اختياري (تحت).
- النصوص كلها بين `"..."` دايماً. أي `:` أو `#` من غير quotes بتكسر الصفحة.

## قواعد الكتابة

**العناوين**
- استخدم `##` للأقسام الرئيسية و`###` للفرعية. ممنوع `#` (العنوان الرئيسي من الـ `title`).
- العناوين دي هي اللي بتتحول لـ Topics nav ولينكات `#id`. يعني `## Basic ML Methods` بيطلع `#basic-ml-methods`.
- خلّي العنوان **نص عادي**: من غير `**` ولا backticks جواه.
- متكررش نفس العنوان في المحاضرة، ومتسميش عنوان `Quiz`.
- متكتبش سطر بيبدأ بـ `## ` جوه code block (مثلاً comment في كود)، لأنه هيظهر في الـ nav بالغلط.

**النص**
- المحتوى بالإنجليزي.
- في MDX الرموز `<` و`{` و`}` في النص العادي بتكسر الصفحة. اكتبها بين backticks: `` `a < b` `` و`` `{x}` ``.
- ممنوع تعليقات HTML (`<!-- -->`). لو عايز تعليق: `{/* ملاحظة */}`.
- المعادلات: مفيش LaTeX حالياً. اكتبها بين backticks أو كصورة. لو محتاجينها قولوا لـ Yosef يضيف KaTeX.

**الكود:** اكتب code block عادي مع اسم اللغة:
````md
```python
print("hello")
```
````

**الصور:** حطها في `public/<course>/lecture-<n>/` وناديها:
````mdx
![Gaussian distribution](/tfml/lecture-1/bell-curve.svg)
````
- اكتب `alt` دايماً، والأسماء lowercase بشرطات.
- صور الامتحانات والـ PDFs الكبيرة: نفس الفكرة، في `public/`.

**SVG جوه الملف** (بيتلوّن مع dark/light لو استخدمت `currentColor`). بصيغة JSX: `className` بدل `class`، و`strokeWidth` بدل `stroke-width`:
````mdx
<svg viewBox="0 0 300 120" className="mx-auto my-6 w-full max-w-md">
  <line x1="10" y1="60" x2="290" y2="60" stroke="currentColor" strokeWidth="2" />
</svg>
````
للرسومات الكبيرة والمعقدة، خليها ملف `.svg` في `public/` أنضف.

## الكويز

بيتكتب في الـ frontmatter وبيظهر لوحده في آخر الصفحة وفي الـ Topics nav:

````yaml
quiz:
  - q: "Question text?"
    options: ["Option A", "Option B", "Option C", "Option D"]
    answer: 2
    explain: "Optional explanation shown after answering."
````

- `answer` = **رقم** الاختيار الصح، و**بيبدأ من 1** (أول اختيار = 1).
- `explain` اختياري.
- المسافات مهمة: كل `- q:` بمسافتين، وباقي الحقول تحتها بأربع.
- النتيجة مش بتتحفظ، ولو عملت refresh بتبدأ من الأول.

## أخطاء شائعة

| المشكلة | السبب |
| --- | --- |
| الصفحة 404 | اسم الفولدر أو الملف فيه حرف كبير/مسافة/عربي، أو الملف في مكان غلط |
| error في الـ dev بيذكر السطر | `<` أو `{` في نص عادي، أو YAML غلط في الـ frontmatter |
| الـ Topics nav مش بيروح للجزء | العنوان فيه `**` أو backticks، أو متكرر |
| الكويز مش ظاهر | مسافات الـ YAML غلط أو `quiz` مش في الـ frontmatter |
| الصورة مش ظاهرة | المسار غلط (لازم يبدأ بـ `/` من جوه `public`) |

## Git

- branch لكل واحد (`feat/yosef-tfml`)، وPR صغير وكتير بدل واحد كبير في الآخر.
- قبل أي push: `git pull --rebase`
- متعملش commit لـ `.env.local` ولا `node_modules`.

## Checklist قبل الـ PR

- [ ] الفولدرات والملفات lowercase بشرطات
- [ ] `title` و`description` موجودين
- [ ] مفيش `#` عنوان رئيسي في المحتوى
- [ ] العناوين نص عادي ومش متكررة
- [ ] الصور ليها `alt` وبتظهر
- [ ] الكويز شغال و`answer` صح
- [ ] `npm run build` عدّى من غير errors
- [ ] اتفرجت على الصفحة في light وdark

## لسه متعملش (متبنوهوش لوحدكم)

أقسام المراجعات والامتحانات السابقة لكل مادة. لو عايز تضيفها كلّم Yosef الأول عشان نتفق على الشكل ومنتعارضش.