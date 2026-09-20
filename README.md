# Suq — React + Vite + Stripe

متجر إلكتروني بصفحتين (`/` المنتجات، `/cart` السلة والدفع)، Frontend بـ React و Backend بـ Express لإنشاء جلسة Stripe Checkout.

## هيكل المشروع

```text
suq-store/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── ProductCard.jsx
│       │   ├── ProductFilters.jsx
│       │   ├── ProductList.jsx
│       │   ├── CartItem.jsx
│       │   ├── CartSummary.jsx
│       │   ├── DeliveryOptions.jsx
│       │   └── PromoCode.jsx
│       ├── pages/
│       │   ├── Home.jsx
│       │   └── Cart.jsx
│       ├── context/CartContext.jsx
│       ├── reducer/cartReducer.js
│       ├── services/api.js
│       ├── data/areas.js
│       └── utils/
│           ├── pricing.js
│           └── format.js
└── server/
    ├── package.json
    ├── server.js
    ├── pricing.js
    └── .env.example
```

## التشغيل من الصفر

المشروع جاهز، فقط ثبّت الـ packages (لا حاجة لـ `npm create vite`):

```bash
# Terminal 1 — Backend
cd server
npm install
cp .env.example .env        # ثم ضع STRIPE_SECRET_KEY الخاص بك
npm start                   # http://localhost:4242

# Terminal 2 — Frontend
cd client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

Dependencies:

- client: `react`, `react-dom`, `react-router-dom`, `lucide-react`، و dev: `vite`, `@vitejs/plugin-react`
- server: `express`, `cors`, `dotenv`, `stripe`

## إعداد Stripe

1. أنشئ حساب على https://dashboard.stripe.com وفعّل **Test mode** (المفتاح العلوي).
2. من Developers → API keys انسخ **Secret key** (`sk_test_...`) وضعه في `server/.env`.
3. أعد تشغيل الـ server.
4. جرّب الدفع ببطاقة الاختبار: `4242 4242 4242 4242`، أي تاريخ مستقبلي، أي CVC.

ملاحظات:

- لا حاجة لـ `VITE_STRIPE_PUBLISHABLE_KEY` هنا، لأن السيرفر يرجع رابط Stripe Checkout والمتصفح يحوّل المستخدم إليه مباشرة. تحتاج الـ publishable key فقط لو استخدمت Stripe Elements (فورم دفع داخل موقعك).
- بعد الدفع يرجع Stripe المستخدم إلى `/cart?status=success` فتفرغ السلة وتظهر رسالة نجاح. هذا كافٍ للتعلم. في الإنتاج يجب تأكيد الدفع عبر **Webhook** (`checkout.session.completed`) بدل الاعتماد على الرابط.
- لا تضع `.env` في Git (موجود في `.gitignore`).

## الشرح

**1. كيف يعمل Context:** `CartContext` هو "صندوق مشترك" يحتفظ بحالة السلة ودوالها. `CartProvider` يلف التطبيق في `main.jsx`، وأي component يقرأ منه عبر `useCart()` بدون تمرير props.

**2. كيف يعمل useReducer:** بدل عدة `useState`، عندنا دالة `cartReducer(state, action)` تأخذ الحالة الحالية وأمرًا (مثل `ADD_TO_CART`) وترجع حالة جديدة دون تعديل القديمة. الـ Provider يستدعي `dispatch({type, payload})`.

**3. انتقال البيانات:** المنتجات تُجلب في `Home` وتنزل كـ props إلى `ProductList` ثم `ProductCard`. السلة لا تمر بـ props: `ProductCard` و`CartItem` و`Header` يستدعون `useCart()` مباشرة. حالة التوصيل والبروموكود تعيش في `Cart.jsx` وتنزل لأبنائها.

**4. React Router:** `BrowserRouter` في `main.jsx`، و`<Routes>` في `App.jsx` تعرض `Home` عند `/` و`Cart` عند `/cart`. الـ Header خارج `<Routes>` فيظهر في كل الصفحات، و`NavLink` يضيف class `active` للرابط الحالي.

**5. إضافة المنتج:** الزر ينادي `addToCart(product)` ← `dispatch(ADD_TO_CART)` ← الـ reducer يبحث بالـ `id`. إن وجد يزيد `qty`، وإلا يضيف عنصرًا جديدًا بـ `qty: 1`. السلة تُحفظ في `localStorage` عبر `useEffect`.

**6. حساب الـ subtotal:** في `utils/pricing.js` بـ `reduce` على السلة. الحساب كله بالسنتات (أعداد صحيحة) لتجنب أخطاء الكسور العشرية، ولا يتحول لدولار إلا عند العرض بـ `formatCents`.

**7. Delivery:** `deliveryMethod` = `pickup` أو `delivery`. عند `delivery` تظهر قائمة المناطق من `data/areas.js`. الرسوم تُضاف فقط إذا كان delivery ومنطقة مختارة، وعند الرجوع لـ pickup تُمسح المنطقة والرسوم.

**8. Promo Code:** يظهر رابط "Have a promo code?" ثم حقل. `moh123` (بدون حساسية لحالة الأحرف) يفعّل `promoApplied = true` وتظهر رسالة النجاح. كود خاطئ يعرض "Invalid promo code". بعد النجاح يُعطَّل الحقل والزر، ولأنه مجرد `boolean` لا يمكن تطبيقه مرتين.

**9. الخصومات:** كلاهما محسوب من الـ subtotal الأصلي وليس من السعر بعد الخصم:
`promo = subtotal × 20%` و`extra = subtotal × 10%` إذا subtotal > $200، ثم
`total = subtotal + deliveryFee − promo − extra`. مثال: 250 → −50 و −25.

**10. كيف يعمل Stripe:** عند الضغط على Pay، React يرسل لـ `POST /create-checkout-session` فقط `id` و`qty` لكل منتج، ونوع التوصيل والمنطقة والكود. السيرفر يجلب الأسعار الحقيقية من DummyJSON ويعيد حساب كل شيء بنفس منطق `pricing.js`، ثم ينشئ line items (المنتجات + رسوم التوصيل) وكوبون بمبلغ الخصم الكلي، وينشئ Checkout Session ويرجع `url`. المتصفح يحوّل المستخدم لصفحة Stripe الآمنة.

**11. لماذا Secret Key لا تكون في React:** كل كود الـ frontend (حتى متغيرات `VITE_`) يتحمل في متصفح كل زائر ويمكن قراءته. من يملك الـ secret key يستطيع إنشاء مدفوعات واسترجاعات والوصول لبيانات حسابك. لذلك يبقى المفتاح في السيرفر فقط. وللسبب نفسه لا نثق بالأسعار القادمة من المتصفح؛ السيرفر يعيد حسابها.

## Flow المشروع

```text
Products (fetch من DummyJSON في Home)
↓
Add to Cart (ProductCard → addToCart)
↓
Context (CartProvider)
↓
useReducer (cartReducer يحدّث الـ qty أو يضيف عنصر)
↓
Cart (/cart يقرأ السلة عبر useCart)
↓
Delivery / Pickup (state في Cart.jsx)
↓
Area (تضيف رسوم التوصيل)
↓
Promo Code (moh123 → promoApplied)
↓
Discounts (20% promo + 10% إذا > $200، من الـ subtotal)
↓
Cart Summary (calculateTotals → إيصال الطلب)
↓
Stripe Checkout (السيرفر يتحقق ويعيد الحساب وينشئ Session)
↓
Payment (صفحة Stripe → رجوع إلى /cart?status=success)
```
