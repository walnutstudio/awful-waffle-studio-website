import React from 'react';

const TermsOfServicePage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <h1 className="font-orbitron text-4xl sm:text-5xl font-extrabold text-white mb-6">Terms of Service</h1>
      <div className="space-y-6 text-gray-200 max-w-3xl">
        <p>
          By using this website, you agree to these terms. If you do not agree, please discontinue
          use of the site.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Use of Site</h2>
        <p>
          Content is provided for informational and promotional purposes. Do not misuse the site or
          attempt to disrupt its operation.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Intellectual Property</h2>
        <p>
          All trademarks, logos, and content are the property of their respective owners. You may not
          copy or redistribute content without permission.
        </p>
        <h2 className="font-orbitron text-2xl text-white">Changes</h2>
        <p>
          We may update these terms from time to time. Continued use of the site constitutes
          acceptance of the updated terms.
        </p>
      </div>
    </div>
  );
};

export default TermsOfServicePage;


