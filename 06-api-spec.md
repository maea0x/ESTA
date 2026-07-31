# مواصفات واجهة برمجة التطبيقات (API Specification)

هذا المستند يحدد جميع نقاط النهاية (Endpoints) الخاصة بالواجهة الخلفية (Backend) لمشروع ESTA.

**القواعد العامة:**
- **عنوان URL الأساسي:** `/api`
- **المصادقة:** جميع نقاط النهاية تتطلب مصادقة عبر JWT يتم إرساله في HttpOnly Cookie ما لم يُذكر خلاف ذلك.
- **عزل المستأجرين (Tenant Isolation):** تقوم الواجهة الخلفية تلقائيًا بتصفية جميع الطلبات بناءً على `organizationId` المرتبط بالمستخدم الذي قام بتسجيل الدخول.
- **تنسيق الأخطاء:** أخطاء التحقق (Validation errors) من NestJS تُرجع رمز `400 Bad Request` مع جسم يحتوي على مصفوفة من الرسائل.
  ```json
  {
    "message": [
      "email must be an email",
      "password must be longer than or equal to 12 characters"
    ],
    "error": "Bad Request",
    "statusCode": 400
  }
  ```

---

## 1. واجهة برمجة تطبيقات المستخدمين (Users API)

نقاط النهاية لإدارة المستخدمين داخل المؤسسة.

### 1.1. جلب قائمة المستخدمين

يجلب جميع المستخدمين المرتبطين بمؤسسة المستخدم الحالي.

*   **Endpoint:** `GET /api/users`
*   **الصلاحيات المطلوبة:** `ADMIN`, `MANAGER`
*   **الاستجابة الناجحة (200 OK):**
    *   **الوصف:** تُرجع مصفوفة من كائنات المستخدمين.
    *   **الجسم (Body):**
      ```json
      [
        {
          "id": "clx1b2c3d0001a2b3c4d5e6f7",
          "firstName": "Ahmed",
          "lastName": "Ali",
          "email": "ahmed.ali@example.com",
          "status": "ACTIVE",
          "roles": ["MANAGER"]
        },
        {
          "id": "clx1b4e5f0002g3h4i5j6k7l8",
          "firstName": "Fatima",
          "lastName": "Zahra",
          "email": "fatima.zahra@example.com",
          "status": "PENDING",
          "roles": ["SALES"]
        }
      ]
      ```
*   **استجابات الخطأ:**
    *   `401 Unauthorized`: إذا لم يتم توفير رمز مصادقة صالح.
    *   `403 Forbidden`: إذا كان المستخدم لا يملك الصلاحيات اللازمة.

### 1.2. إنشاء مستخدم جديد

يقوم بإنشاء مستخدم جديد داخل مؤسسة المستخدم الحالي وتعيين دور له.

*   **Endpoint:** `POST /api/users`
*   **الصلاحيات المطلوبة:** `ADMIN`
*   **جسم الطلب (Request Body):**
    *   **الوصف:** بيانات المستخدم الجديد.
    *   **التنسيق:** `application/json`
    *   **المحتوى:**
      ```json
      {
        "firstName": "Sami",
        "lastName": "Khaled",
        "email": "sami.khaled@example.com",
        "role": "SALES",
        "temporaryPassword": "a-very-strong-temporary-password"
      }
      ```
*   **الاستجابة الناجحة (201 Created):**
    *   **الوصف:** تُرجع كائن المستخدم الذي تم إنشاؤه حديثًا (بدون كلمة المرور).
    *   **الجسم (Body):**
      ```json
      {
        "id": "clx1b6g7h0003m4n5o6p7q8r9",
        "firstName": "Sami",
        "lastName": "Khaled",
        "email": "sami.khaled@example.com",
        "status": "PENDING",
        "roles": ["SALES"]
      }
      ```
*   **استجابات الخطأ:**
    *   `400 Bad Request`: إذا كانت بيانات الإدخال غير صالحة (مثل بريد إلكتروني مكرر، كلمة مرور قصيرة).
    *   `401 Unauthorized`: إذا لم يتم توفير رمز مصادقة صالح.
    *   `403 Forbidden`: إذا كان المستخدم لا يملك صلاحية `ADMIN`.

---