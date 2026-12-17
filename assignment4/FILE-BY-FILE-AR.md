# شرح الملفات بالعربي

ده ملف للفهم بس، مش محتاج تسلمه. الغرض منه إنك تعرف كل ملف بيعمل إيه لو حد سألك عن التسليم بتاعك.

---

## قبل ما تشغل حاجة - ٥ حاجات على جهازك

1. **شغّل MySQL** من XAMPP Control Panel (زرار Start قدام MySQL).
2. **بيانات الدخول الافتراضية** زي XAMPP بالظبط: يوزر `root`، باسورد فاضي، بورت `3306`، هوست `localhost`. لو الباسورد بتاعك مش فاضي، افتح ملف `.env` وحط الباسورد في `DB_PASSWORD`.
3. **Node.js 18 أو أحدث** (`node -v`). المشروع اتجرب على Node 22.
4. **بورت 3000 فاضي** للـ API. لو مشغول، غيّر `PORT` في `.env`.
5. لو PowerShell رافض يشغل `npm`، اكتب `npm.cmd install` وبعدها `npm.cmd start`.

مش محتاج تعمل الداتابيز بنفسك: أول ما السيرفر يشتغل بيعمل `store_db` والجداول التلاتة لوحدها.

---

## الترتيب اللي بتشغّل بيه

```bash
cd part3-api
npm install
copy .env.example .env
npm start
```

هتلاقي في الشاشة:

```
Connected to MySQL. Database "store_db" and its tables are ready.
API running on http://localhost:3000
```

---

## الملفات ملف ملف

### الجزء الأول والجزء التاني

- **`part1-erd/erd-musicana.png`** - رسمة الـ ERD بتاعة Musicana (Chen). ٤ كيانات: MUSICIAN و INSTRUMENT و ALBUM و SONG، و٤ علاقات: PLAYS و PERFORMS (M:N)، و PRODUCES و CONTAINS (1:N). المفاتيح الأساسية تحتها خط.
- **`part2-mapping/schema-mapping.png`** - الـ mapping بتاع الـ User/Product ERD: تلات جداول `users` و `user_phones` و `products`، ومكتوب فين الـ PK والـ FK.
- **`part2-mapping/schema.sql`** - نفس الـ mapping مكتوب SQL جاهز للتنفيذ، فيه الـ FOREIGN KEY والـ CASCADE.

### الجزء التالت - المشروع نفسه

- **`part3-api/server.js`** - نقطة البداية. بيقرا `.env`، بيوصّل كل الراوترز على `/api/...`، وبعدين بيشغّل السيرفر. ولو فتحت `http://localhost:3000/` هتلاقي قايمة بكل الـ endpoints.
- **`part3-api/src/config/db.js`** - ده بند ١ في الواجب: بيعمل connection pool بـ `mysql2/promise`، بيعمل الداتابيز لو مش موجودة، وبيعمل الجداول التلاتة.
- **`part3-api/src/routes/products.js`** - بند ٢ (إضافة، عرض الكل، عرض واحد بالـ ID، تعديل، حذف) + بند ٧ (تغيير سعر Bread لـ 25) + بند ٨ (حذف Eggs).
- **`part3-api/src/routes/suppliers.js`** - بند ٣: نفس عمليات الـ CRUD على جدول الموردين.
- **`part3-api/src/routes/sales.js`** - بند ٤: تسجيل عملية بيع، عرض كل المبيعات، وعرض مبيعات منتج معين.
- **`part3-api/src/routes/schema.js`** - بند ٥: إضافة عمود Category، حذفه، تحويل ContactNumber لـ VARCHAR(15)، وإضافة NOT NULL على ProductName. كل واحدة بتتأكد من شكل الجدول الأول وبترجع رسالة واضحة لو اتعملت مرتين.
- **`part3-api/src/routes/seed.js`** - بند ٦: endpoint بينادي على دالة الإدخال.
- **`part3-api/src/services/seedData.js`** - الإدخال نفسه: FreshFoods + تلات منتجات + عملية بيع ٢ Milk في 2025-05-20. آمن لو شغّلته مرتين، مش بيكرر البيانات.
- **`part3-api/src/routes/reports.js`** - بنود ٩ لـ ١٣: الخمس تقارير (إجمالي المبيعات لكل منتج، أعلى مخزون، الموردين اللي بيبدأوا بحرف F، المنتجات اللي اتباعت أبدًا، وكل المبيعات بالـ JOIN). كل رد فيه نص الـ SQL اللي اتنفذ.
- **`part3-api/src/routes/admin.js`** - بنود ١٤ و١٥ و١٦: إنشاء يوزر `store_manager` وصلاحيات SELECT/INSERT/UPDATE، وبعدها سحب UPDATE، وبعدها إعطاء DELETE على جدول Sales بس.
- **`part3-api/src/middleware/errorHandler.js`** - بيحوّل أخطاء MySQL لرسائل JSON مفهومة (زي تكرار قيمة أو مفتاح أجنبي مش موجود) بدل ما السيرفر يقع.
- **`part3-api/src/utils/http.js`** - تلات دوال صغيرة مستخدمة في كل الراوترز: `httpError` و `asyncHandler` و `parseId`.
- **`part3-api/sql/01-schema.sql`** - تعريف الجداول التلاتة. الكود بيشغّله تلقائي عند التشغيل، وينفع تنسخه في phpMyAdmin لو حبيت.
- **`part3-api/sql/02-store-manager.sql`** - بنود ١٤-١٦ مكتوبة SQL عادي، لو حابب تنفذها من phpMyAdmin بدل الـ API.
- **`part3-api/scripts/seed.js`** - بند ٦ من التيرمنال: `npm run seed`.
- **`part3-api/postman/Assignment4.postman_collection.json`** - كل الـ endpoints جاهزة في Postman، مقسمة بنفس أرقام بنود الواجب. Import وبعدين Send.
- **`part3-api/.env.example`** - الإعدادات. تنسخه لـ `.env` وتغير اللي محتاجه.
- **`part3-api/README.md`** - دليل التشغيل بالإنجليزي: الخطوات، جدول كل الـ endpoints، وترتيب التجربة، وحلول الأخطاء الشائعة.
- **`bonus.txt`** - حل LeetCode 1581 (Customer Who Visited but Did Not Make Any Transactions) بالـ SQL.

---

## لو الدكتور سألك

- **ليه `user_phones` جدول لوحده؟** لأن `phone` في الرسمة مكتوب بشكل بيضاوي مزدوج، وده معناه إنه multivalued attribute (المستخدم ممكن يكون له أكتر من رقم)، فبيتحول لجدول مستقل بمفتاح مركب.
- **ليه `user_id` في `products`؟** لأن العلاقة `Own` واحد لكثير، والمفتاح الأجنبي بيتحط في الناحية اللي فيها "كثير".
- **ليه `ProductName` في الأول بيقبل NULL؟** عشان بند ٥ يبقى ليه معنى حقيقي لما نضيف عليه NOT NULL. نفس الكلام في `ContactNumber` اللي بيبدأ TEXT وبعدين يتحول VARCHAR(15).
- **ليه بند ١٤-١٦ بتحتاج root؟** لأن إنشاء يوزر وتغيير صلاحياته محتاج صلاحية GRANT، فبتتنفذ على نفس الـ pool بتاع root.
- **ليه تسجيل بيعة مش بينقص المخزون؟** لأن الواجب معرّف المخزون والمبيعات كحاجتين منفصلتين، ولو نقصنا المخزون أرقام التقارير هتختلف عن المطلوب.
- **إيه `ON DELETE`؟** `Products.SupplierID` بيه `SET NULL` عشان تقدر تحذف مورد من غير ما تمسح منتجاته، و `Sales.ProductID` بيه `CASCADE` عشان حذف منتج بيشيل مبيعاته معاه.
