import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

export default function ContactPage() {
  const [form, setForm] = useState({
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    setSent(false);
    try {
      await api.submitInquiry({
        ...form,
        total_pkr: 0,
        items: [],
      });
      setSent(true);
      setForm({ contact_name: '', contact_email: '', contact_phone: '', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
          Engineering Support &amp; Inquiries
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4FFFF] mt-1">
          Contact RoboMart Hub
        </h1>
        <p className="text-sm text-[#A5BEC3] mt-1">
          Questions about robotics hardware, university project submissions, or demo inquiries?
          Message our team directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: Mail,
              title: 'Academic Lab Email (Demo)',
              value: 'support@robomart.demo',
            },
            {
              icon: Phone,
              title: 'Lab Helpline (Demo)',
              value: '+92 300 0000000',
            },
            {
              icon: MapPin,
              title: 'Campus Innovation Center',
              value: 'AI & Robotics Research Wing, Engineering Block (Demo)',
            },
          ].map((item) => (
            <div key={item.title} className="glass-card rounded-2xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#061116] border border-[#00E5F0]/40 flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5 text-[#00E5F0]" />
              </div>
              <div>
                <h3 className="text-xs font-mono uppercase text-[#A5BEC3]">{item.title}</h3>
                <p className="text-sm font-medium text-[#F4FFFF] mt-1">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 glass-panel cyber-panel-circuit rounded-3xl p-6 sm:p-8 border border-[#00E5F0]/25 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#F4FFFF]">Send a Message</h2>

          {sent && (
            <div className="p-3.5 rounded-xl bg-[#00BFA6]/15 border border-[#00BFA6]/45 text-[#F4FFFF] text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#00E5F0]" />
              Message logged! An administrator can view it in the Admin Inquiries tab.
            </div>
          )}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={form.contact_name}
              onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
            />
            <input
              type="email"
              required
              placeholder="Your Email *"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
            />
          </div>

          <input
            type="text"
            placeholder="Phone Number (Optional)"
            value={form.contact_phone}
            onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
          />

          <textarea
            rows={4}
            required
            placeholder="Write your question or inquiry..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
          />

          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 rounded-xl cyber-btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
