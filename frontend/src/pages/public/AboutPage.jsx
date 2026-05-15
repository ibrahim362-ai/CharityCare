import { 
  Heart, 
  Target, 
  Users, 
  Award, 
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
  Globe,
  Star,
  CheckCircle,
  ArrowRight,
  DollarSign,
  Baby,
  Calendar,
  Lightbulb,
  HeartHandshake
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-yellow-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6 animate-slide-up">
            <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span className="text-sm font-bold text-white">Our Story</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            About
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              CharityCare
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Dedicated to providing love, care, and hope to children in need since 2014
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {[
              { value: '150+', label: 'Children', icon: Baby },
              { value: '500+', label: 'Donors', icon: Users },
              { value: '10+', label: 'Years', icon: Calendar },
              { value: '$500K+', label: 'Raised', icon: DollarSign }
            ].map((stat, index) => (
              <div key={index} className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <stat.icon className="w-6 h-6 text-white mx-auto mb-2" />
                <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-sm text-white/80 font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Mission & Vision */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          <div className="group relative p-8 rounded-3xl bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up">
            <div className="absolute -top-6 left-8">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-4">
                Our Mission
              </h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                To provide comprehensive care, education, and support to vulnerable children,
                ensuring they have the opportunity to grow, thrive, and reach their full potential
                in a safe and nurturing environment.
              </p>

              <div className="mt-6 space-y-3">
                {['Quality Education', 'Healthcare Access', 'Emotional Support', 'Safe Environment'].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="group relative p-8 rounded-3xl bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 hover:border-pink-500 dark:hover:border-pink-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="absolute -top-6 left-8">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg">
                <Heart className="w-8 h-8 text-white" fill="currentColor" />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-4">
                Our Vision
              </h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                A world where every child has access to love, care, education, and the resources
                they need to build a bright future, regardless of their circumstances.
              </p>

              <div className="mt-6 space-y-3">
                {['Equal Opportunities', 'Bright Futures', 'Community Impact', 'Global Reach'].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-yellow-500 flex-shrink-0" fill="currentColor" />
                    <span className="text-gray-700 dark:text-gray-300 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Our Values */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 mb-6">
              <Award className="w-5 h-5 text-purple-500" />
              <span className="text-sm font-bold text-purple-600 dark:text-purple-400">Core Values</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
              What We <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Stand For</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our values guide everything we do and shape how we serve our children
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: HeartHandshake,
                title: 'Compassion',
                description: 'We treat every child with love, dignity, and respect',
                color: 'from-pink-500 to-rose-600',
                bgColor: 'bg-pink-50 dark:bg-pink-900/20'
              },
              {
                icon: Award,
                title: 'Excellence',
                description: 'We strive for the highest standards in everything we do',
                color: 'from-yellow-500 to-orange-600',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
              },
              {
                icon: Shield,
                title: 'Integrity',
                description: 'We operate with transparency and accountability',
                color: 'from-blue-500 to-cyan-600',
                bgColor: 'bg-blue-50 dark:bg-blue-900/20'
              },
              {
                icon: Lightbulb,
                title: 'Innovation',
                description: 'We embrace new ideas to better serve our children',
                color: 'from-purple-500 to-indigo-600',
                bgColor: 'bg-purple-50 dark:bg-purple-900/20'
              },
              {
                icon: Users,
                title: 'Community',
                description: 'We build strong partnerships and relationships',
                color: 'from-green-500 to-emerald-600',
                bgColor: 'bg-green-50 dark:bg-green-900/20'
              },
              {
                icon: Zap,
                title: 'Impact',
                description: 'We focus on creating lasting, meaningful change',
                color: 'from-orange-500 to-red-600',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20'
              }
            ].map((value, index) => (
              <div 
                key={index}
                className={`group relative p-8 rounded-3xl ${value.bgColor} border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${value.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {value.title}
                </h3>

                <p className="text-gray-700 dark:text-gray-300">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Our Story */}
        <div className="mb-20">
          <div className="relative p-10 md:p-12 rounded-3xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-2 border-gray-100 dark:border-gray-700 shadow-2xl">
            <div className="absolute -top-6 left-8">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
                <Globe className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="mt-4">
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-6">
                Our Story
              </h2>
              
              <div className="space-y-6 text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                <p>
                  <strong className="text-purple-600 dark:text-purple-400">CharityCare was founded in 2014</strong> with a simple but powerful mission: to provide
                  love, care, and hope to children who need it most. What started as a small
                  initiative has grown into a comprehensive program serving over 150 children.
                </p>
                
                <p>
                  Over the years, we've expanded our services to include <strong className="text-pink-600 dark:text-pink-400">education support,
                  healthcare, nutrition programs, and emotional counseling</strong>. We work closely with
                  families, communities, and partners to ensure every child receives holistic care.
                </p>
                
                <p>
                  Today, CharityCare stands as a <strong className="text-indigo-600 dark:text-indigo-400">beacon of hope</strong>, transforming lives and building
                  brighter futures for vulnerable children. With the support of our dedicated donors
                  and volunteers, we continue to grow and make a lasting impact.
                </p>
              </div>

              {/* Timeline */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { year: '2014', event: 'Founded', icon: Star },
                  { year: '2017', event: '50 Children', icon: Baby },
                  { year: '2020', event: '100 Children', icon: TrendingUp },
                  { year: '2024', event: '150+ Children', icon: Award }
                ].map((milestone, index) => (
                  <div key={index} className="text-center p-6 rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700">
                    <milestone.icon className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                    <div className="text-3xl font-black text-gray-900 dark:text-white mb-1">{milestone.year}</div>
                    <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">{milestone.event}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 p-12 text-center">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Heart className="w-5 h-5 text-white" fill="currentColor" />
              <span className="text-sm font-bold text-white">Join Our Mission</span>
            </div>

            <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
              Be Part of Our Story
            </h2>
            
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              Your support can help us continue transforming lives and building brighter futures for children in need
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/dashboard/donate"
                className="group px-8 py-4 rounded-2xl bg-white text-purple-600 font-bold hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-xl"
              >
                <span className="flex items-center justify-center gap-2">
                  <Heart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  Start Donating
                </span>
              </Link>
              
              <Link
                to="/children"
                className="group px-8 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white font-bold hover:bg-white/20 transition-all duration-300 hover:scale-105"
              >
                <span className="flex items-center justify-center gap-2">
                  Meet Our Children
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
