/* Centralised copy for legal pages — keeps one source of truth */

export const LEGAL_CONTENT = {
  terms: {
    eyebrow: 'LEGAL',
    title: 'Terms of Service',
    intro:
      'These Terms govern your use of CitePlus, the tourism platform operated by IMAGE Rwanda. By using our services you agree to the terms below — please read them carefully.',
    updated: 'April 2026',
    sections: [
      {
        id: 'acceptance',
        heading: '1. Acceptance of terms',
        body: [
          'By creating an account, browsing itineraries, or making a booking on CitePlus, you agree to be bound by these Terms of Service and our Privacy Policy.',
          'If you do not agree, you must not use the platform.',
        ],
      },
      {
        id: 'eligibility',
        heading: '2. Eligibility',
        body: [
          'You must be at least 18 years old or have the consent of a parent or legal guardian to use CitePlus.',
          'You agree to provide accurate, complete, and up-to-date information when registering.',
        ],
      },
      {
        id: 'accounts',
        heading: '3. Accounts and security',
        body: [
          'You are responsible for keeping your password and account credentials secure. You must notify us immediately of any unauthorised access.',
          'CitePlus is not liable for losses caused by unauthorised use of your account where you have failed to follow reasonable security practices.',
        ],
      },
      {
        id: 'bookings',
        heading: '4. Bookings, payments, and refunds',
        body: [
          'Bookings on CitePlus are confirmed only after successful payment processing. Prices are listed in USD unless otherwise specified.',
          'Cancellation and refund terms are specific to each itinerary and shown at the time of booking. Force majeure events (natural disasters, civil unrest, government action) may affect refund eligibility.',
        ],
      },
      {
        id: 'planners',
        heading: '5. Planner responsibilities',
        body: [
          'Approved planners are independent operators responsible for the quality, safety, and legality of the experiences they offer on CitePlus.',
          'Planners must hold all required Rwanda Development Board permits and tour-operator authorisations.',
        ],
      },
      {
        id: 'conduct',
        heading: '6. Acceptable use',
        body: [
          'You agree not to misuse CitePlus, including by attempting to disrupt the service, posting unlawful content, or fraudulently misrepresenting bookings or reviews.',
          'We may suspend or terminate accounts that violate these Terms.',
        ],
      },
      {
        id: 'liability',
        heading: '7. Limitation of liability',
        body: [
          'CitePlus acts as a marketplace connecting travellers with planners. To the fullest extent permitted by law, our liability is limited to the value of the booking in question.',
          'We are not responsible for indirect or consequential damages arising from your use of the platform.',
        ],
      },
      {
        id: 'changes',
        heading: '8. Changes to these terms',
        body: [
          'We may update these Terms from time to time. Material changes will be notified via email or in-product notice at least 14 days in advance.',
        ],
      },
      {
        id: 'contact',
        heading: '9. Contact',
        body: [
          'Questions? Email legal@citeplus.rw or write to IMAGE Rwanda, Kigali, Rwanda.',
        ],
      },
    ],
  },

  privacy: {
    eyebrow: 'LEGAL',
    title: 'Privacy Policy',
    intro:
      'CitePlus respects your privacy. This Policy describes what information we collect, how we use it, and your rights regarding your personal data.',
    updated: 'April 2026',
    sections: [
      {
        id: 'collect',
        heading: '1. What we collect',
        body: [
          'Account data: name, email, phone number, profile image.',
          'Booking data: itinerary selections, traveller details, payment metadata (we do not store full card numbers).',
          'Usage data: IP address, device type, pages visited, and interactions, used for security and product improvement.',
        ],
      },
      {
        id: 'use',
        heading: '2. How we use your data',
        body: [
          'To provide and operate the CitePlus platform — registering accounts, processing bookings, sending booking confirmations.',
          'To communicate with you about your bookings, account, and (if you consent) marketing emails.',
          'To detect, prevent, and respond to fraud, abuse, or security incidents.',
          'To comply with legal obligations including tax and tourism-board reporting requirements.',
        ],
      },
      {
        id: 'sharing',
        heading: '3. Who we share with',
        body: [
          'Approved planners receive the traveller information necessary to fulfil your booking.',
          'Payment processors process your payment securely. We never share your full payment details with planners.',
          'Service providers (email, hosting, analytics) acting under contract.',
          'Authorities when required by law.',
        ],
      },
      {
        id: 'retention',
        heading: '4. How long we keep data',
        body: [
          'Account data is retained while your account is active and for up to 5 years after closure (for legal and tax requirements).',
          'You can request deletion of your account at any time by contacting privacy@citeplus.rw.',
        ],
      },
      {
        id: 'rights',
        heading: '5. Your rights',
        body: [
          'You may access, correct, export, or delete your personal data at any time from your account settings or by contacting us.',
          'You may unsubscribe from marketing emails using the link in any of those emails.',
        ],
      },
      {
        id: 'security',
        heading: '6. Security',
        body: [
          'We use industry-standard practices including TLS encryption in transit, hashed passwords (bcrypt), JWT-based authentication, and rate-limited APIs.',
          'No system is 100% secure — please notify us immediately of any suspected breach at security@citeplus.rw.',
        ],
      },
      {
        id: 'cookies-link',
        heading: '7. Cookies',
        body: [
          'For details on the cookies we use, see our Cookie Policy.',
        ],
      },
      {
        id: 'contact',
        heading: '8. Contact',
        body: [
          'Privacy questions: privacy@citeplus.rw.',
        ],
      },
    ],
  },

  cookies: {
    eyebrow: 'LEGAL',
    title: 'Cookie Policy',
    intro:
      'CitePlus uses cookies and similar technologies to make the platform work, remember your preferences, and improve our services.',
    updated: 'April 2026',
    sections: [
      {
        id: 'what',
        heading: '1. What is a cookie',
        body: [
          'A cookie is a small text file stored on your device by your browser. We also use similar technologies like localStorage and pixels.',
        ],
      },
      {
        id: 'types',
        heading: '2. Types of cookies we use',
        body: [
          'Strictly necessary — for login sessions, security, and core platform functionality. These cannot be turned off.',
          'Functional — to remember preferences such as language, recently viewed itineraries, and saved trips.',
          'Analytics — to understand how the platform is used so we can improve it. Aggregated and anonymised where possible.',
        ],
      },
      {
        id: 'manage',
        heading: '3. Managing cookies',
        body: [
          'Most browsers let you block or delete cookies in their settings. Note that disabling strictly necessary cookies will prevent CitePlus from functioning correctly (e.g. you will not be able to stay logged in).',
        ],
      },
      {
        id: 'third',
        heading: '4. Third-party cookies',
        body: [
          'We may use trusted third parties (e.g. for analytics or payments). These providers operate under their own privacy and cookie policies.',
        ],
      },
      {
        id: 'changes',
        heading: '5. Changes',
        body: [
          'We may update this Cookie Policy. The "Last updated" date at the top reflects when changes were made.',
        ],
      },
      {
        id: 'contact',
        heading: '6. Contact',
        body: [
          'Questions about cookies? Email privacy@citeplus.rw.',
        ],
      },
    ],
  },
};
