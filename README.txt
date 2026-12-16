HANITECH DIGITAL WEBSITE + FIREBASE INQUIRIES
============================================

Files
- index.html / style.css / script.js: public bilingual website
- firebase-config.js: Firebase web configuration
- admin.html / admin.css / admin.js: separate Super Admin inquiry dashboard
- assets/hanitech-logo.png: original HaniTech logo
- FIRESTORE_RULES.txt: Firestore security rules for this website project

Firebase project
- Project ID: hanitech-digital-website
- Authentication: Email/Password
- Firestore collections: admins, inquiries

DEPLOY TO VERCEL
1. Download and extract this ZIP.
2. In your Vercel project, upload/push the contents of this folder to the project root (keep the assets folder).
3. Ensure index.html is at the project root. Deploy/redeploy.
4. Public website: https://hanitechdigital.com
5. Super Admin page: https://hanitechdigital.com/admin.html

FIRESTORE
1. Open Firebase Console > Firestore Database > Rules.
2. Review and publish the rules in FIRESTORE_RULES.txt.
3. Ensure the admins/{your-auth-uid} document exists with:
   email: your admin email
   role: superadmin
   status: active
4. Do not allow public writes to admins.

ADMIN SIGN-IN
Use the authorized Firebase Authentication Email/Password account already created.
The dashboard checks the signed-in user's UID against admins/{uid}; it does not trust a role entered in the browser.

INQUIRY FLOW
Website form submissions are written to Firestore collection "inquiries" with status "pending".
Super Admin can view inquiries, search/filter them, open WhatsApp contact and update status to Pending, Contacted, Approved or Rejected.

EMAIL NOTIFICATIONS
Automatic outbound email notifications are NOT enabled in this package. Cloudflare Email Routing forwards incoming messages only; it does not send outgoing mail. Configure a verified outbound email provider and its secure integration before claiming email alerts are active. Do not put private provider keys in frontend files.

IMPORTANT
Firebase web configuration is intended for client-side use; Firestore Security Rules provide access control. Keep admin privileges restricted to the approved UID documents. Add Firebase App Check / anti-spam protection before broad public promotion.
