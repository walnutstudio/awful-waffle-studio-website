import React, { useState } from 'react';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [formStatus, setFormStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({ type: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const target = e.target as HTMLFormElement;
      const fd = new FormData(target);
      fd.append('access_key', '39954793-0e1a-4126-9b70-dc33763bffaf');

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: fd,
      });

      const data = await response.json();
      if (!data?.success) {
        throw new Error(data?.message || 'Submission failed');
      }

      setFormStatus({ type: 'success', message: 'Message sent! We\'ll get back to you shortly.' });
      setFormData({ name: '', email: '', subject: 'General Inquiry', message: '' });
    } catch (err: any) {
      setFormStatus({ type: 'error', message: err?.message || 'Something went wrong while sending your message.' });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setFormStatus({ type: 'idle', message: '' }), 5000);
    }
  };

  const inputClasses = "mt-1 block w-full bg-gray-900/50 border-gray-700 rounded-md shadow-sm focus:ring-accent-pink focus:border-accent-pink sm:text-sm p-3 transition-all duration-300 focus:shadow-glow-pink";

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 min-h-screen">
      <div className="text-center">
        <h1 className="font-orbitron text-4xl md:text-5xl font-bold text-center mb-4 uppercase tracking-wider text-white">
          Get in Touch
        </h1>
        <p className="text-center text-gray-400 max-w-2xl mx-auto mb-12">
          Have a question, a partnership proposal, or just want to say hi? Drop us a line!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Contact Form */}
        <div className="lg:col-span-3 bg-gray-900/50 p-8 rounded-xl border border-gray-800">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300">Name</label>
              <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className={inputClasses} placeholder="Your Name" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
              <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} className={inputClasses} placeholder="your.email@example.com" />
            </div>
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-300">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={inputClasses}
                placeholder="Subject"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-300">Message</label>
              <textarea id="message" name="message" rows={5} required value={formData.message} onChange={handleChange} className={inputClasses} placeholder="Let's talk..."></textarea>
            </div>
            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full inline-flex justify-center py-3 px-4 border border-transparent shadow-sm text-base font-bold rounded-md text-white bg-accent-pink focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-bg focus:ring-accent-pink transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-pink-700 transform hover:scale-105 hover:shadow-glow-pink'
                  }`}
              >
                {isSubmitting ? 'Sending…' : 'Send Message'}
              </button>
            </div>
          </form>
          {formStatus.type !== 'idle' && (
            <div className={`mt-4 p-4 rounded-md text-sm ${formStatus.type === 'success' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
              {formStatus.message}
            </div>
          )}
        </div>

        {/* Contact Info & Map */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-gray-900/50 p-8 rounded-xl border border-gray-800">
            <h3 className="font-orbitron text-xl font-bold mb-6">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <MailIcon className="w-6 h-6 text-accent-pink" />
                <a href="mailto:awfulwafflestudio@gmail.com" className="text-gray-300 hover:text-accent-pink transition-colors">awfulwafflestudio@gmail.com</a>
              </div>
              <div className="flex items-center gap-4">
                <ClockIcon className="w-6 h-6 text-accent-pink" />
                <span className="text-gray-300">Mon - Fri, 9 AM - 6 PM (GMT)</span>
              </div>
            </div>
          </div>
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d52326.98961966089!2d-81.928934!3d34.945658!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88579e19a697460b%3A0x5b8b2838cada7ec9!2sSpartanburg%2C%20SC!5e0!3m2!1sen!2sus!4v1762196710313!5m2!1sen!2sus"
              width="100%"
              height="450"
              className="filter grayscale-100 invert-90 contrast-120"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Studio Location"
            ></iframe>
            <div className="p-4 text-center">
              <p className="text-gray-300">Spartanburg, South Carolina</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


const MailIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const ClockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);


export default ContactPage;