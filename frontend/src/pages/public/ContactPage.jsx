import { useForm } from 'react-hook-form';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  Sparkles,
  Clock,
  MessageCircle,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    // TODO: Implement contact form submission
    console.log(data);
    toast.success('Message sent successfully! We\'ll get back to you soon.');
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-yellow-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span className="text-sm font-bold text-white">Get In Touch</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-white mb-6">
            Contact
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              CharityCare
            </span>
          </h1>
          
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            We'd love to hear from you! Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Contact Cards */}
          {[
            {
              icon: Phone,
              title: 'Call Us',
              info: '+251 11 123 4567',
              subInfo: 'Mon-Fri 9AM-5PM',
              color: 'from-blue-500 to-cyan-600',
              bgColor: 'bg-blue-50 dark:bg-blue-900/20'
            },
            {
              icon: Mail,
              title: 'Email Us',
              info: 'info@charitycare.org',
              subInfo: 'We reply within 24hrs',
              color: 'from-purple-500 to-pink-600',
              bgColor: 'bg-purple-50 dark:bg-purple-900/20'
            },
            {
              icon: MapPin,
              title: 'Visit Us',
              info: '123 Charity Street',
              subInfo: 'Addis Ababa, Ethiopia',
              color: 'from-emerald-500 to-teal-600',
              bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
            }
          ].map((contact, index) => (
            <div 
              key={index}
              className={`group relative p-8 rounded-3xl ${contact.bgColor} border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${contact.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <contact.icon className="w-8 h-8 text-white" strokeWidth={2.5} />
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {contact.title}
              </h3>

              <p className={`text-lg font-semibold bg-gradient-to-br ${contact.color} bg-clip-text text-transparent mb-1`}>
                {contact.info}
              </p>

              <p className="text-sm text-gray-600 dark:text-gray-400">
                {contact.subInfo}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="relative p-8 md:p-10 rounded-3xl bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 shadow-2xl">
              <div className="absolute -top-6 left-8">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                  <MessageCircle className="w-8 h-8 text-white" />
                </div>
              </div>

              <div className="mt-4 mb-8">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                  Send us a Message
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Fill out the form below and we'll get back to you shortly
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Full Name *
                  </label>
                  <input
                    {...register('name', { required: 'Name is required' })}
                    className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                    placeholder="John Doe"
                  />
                  {errors.name && (
                    <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <span>⚠</span> {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                    placeholder="john@example.com"
                  />
                  {errors.email && (
                    <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <span>⚠</span> {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Subject *
                  </label>
                  <input
                    {...register('subject', { required: 'Subject is required' })}
                    className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                    placeholder="How can we help you?"
                  />
                  {errors.subject && (
                    <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <span>⚠</span> {errors.subject.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Message *
                  </label>
                  <textarea
                    {...register('message', { required: 'Message is required' })}
                    className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all resize-none"
                    rows="6"
                    placeholder="Tell us more about your inquiry..."
                  />
                  {errors.message && (
                    <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <span>⚠</span> {errors.message.message}
                    </p>
                  )}
                </div>

                <button 
                  type="submit" 
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold hover:from-teal-600 hover:to-emerald-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/50 shadow-lg flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send Message
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2 space-y-6">
            {/* Office Hours */}
            <div className="p-8 rounded-3xl bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Office Hours
                </h3>
              </div>

              <div className="space-y-4">
                {[
                  { day: 'Monday - Friday', time: '9:00 AM - 5:00 PM', active: true },
                  { day: 'Saturday', time: '10:00 AM - 2:00 PM', active: true },
                  { day: 'Sunday', time: 'Closed', active: false }
                ].map((schedule, index) => (
                  <div 
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      schedule.active 
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800' 
                        : 'bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {schedule.day}
                    </span>
                    <span className={`text-sm font-bold ${
                      schedule.active 
                        ? 'text-emerald-600 dark:text-emerald-400' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {schedule.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Media */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 text-white shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-6 h-6 animate-pulse" />
                <h3 className="text-2xl font-bold">
                  Follow Us
                </h3>
              </div>

              <p className="text-white/90 mb-6">
                Stay connected with us on social media for updates and stories
              </p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Facebook, name: 'Facebook', color: 'hover:bg-blue-600' },
                  { icon: Twitter, name: 'Twitter', color: 'hover:bg-sky-500' },
                  { icon: Instagram, name: 'Instagram', color: 'hover:bg-pink-600' },
                  { icon: Linkedin, name: 'LinkedIn', color: 'hover:bg-blue-700' }
                ].map((social, index) => (
                  <button
                    key={index}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 ${social.color} transition-all hover:scale-105`}
                  >
                    <social.icon className="w-5 h-5" />
                    <span className="text-sm font-semibold">{social.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Response */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-2 border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Quick Response
                </h3>
              </div>

              <p className="text-gray-700 dark:text-gray-300">
                We typically respond to all inquiries within <strong className="text-blue-600 dark:text-blue-400">24 hours</strong> during business days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
