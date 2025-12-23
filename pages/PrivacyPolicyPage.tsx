import React from 'react';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <h1 className="font-orbitron text-4xl sm:text-5xl font-extrabold text-white mb-6">Privacy Policy</h1>
      <div className="space-y-6 text-gray-200 max-w-3xl">
        <p>
          We respect your privacy. This website does not collect personal information beyond what is
          necessary to operate the site and any features you choose to use.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Information We Collect</h2>
        <p>
          We may collect non-personal usage data (such as pages viewed and basic device information)
          to improve site performance and user experience.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Third-Party Services</h2>
        <p>
          If we embed third-party content (for example, a store page), those services may collect their
          own data in accordance with their policies.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Contact</h2>
        <p>
          For any privacy questions, please reach out via our Contact page.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;


