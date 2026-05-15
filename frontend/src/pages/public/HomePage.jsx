import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Heart, 
  Users, 
  DollarSign, 
  Baby, 
  ArrowRight, 
  AlertCircle,
  Sparkles,
  TrendingUp,
  Award,
  Globe,
  Shield,
  Zap,
  Star,
  Target,
  Smile,
  HeartHandshake,
  Gift,
  Calendar,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { childrenService } from '../../services/childrenService';
import { contentService } from '../../services/contentService';
import { donationService } from '../../services/donationService';

export default function HomePage() {
  const { data: childrenData, error: childrenError } = useQuery(
    'featured-children',
    () => childrenService.getAll({ limit: 6, status: 'active' }),
    { retry: false }
  );

  const { data: newsData } = useQuery(
    'latest-news',
    () => contentService.getAll({ type: 'news', published: true, limit: 3 }),
    { retry: false }
  );

  const { data: stats } = useQuery(
    'home-stats',
    () => donationService.getStatistics(),
    { retry: false }
  );

  const backendUnavailable = childrenError?.response?.status === 500 || childrenError?.code === 'ERR_NETWORK';

  return (
    <div className="bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      
      {/* Hero Section - Completely New Design */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-pink-400 to-purple-600 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-yellow-400 to-orange-600 rounded-full blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div className="text-center lg:text-left space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20 backdrop-blur-sm">
                <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
                <span className="text-sm font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  #1 Charity Platform in Ethiopia
                </span>
              </div>

              <h1 className="text-5xl md:text-7xl font-black leading-tight">
                <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Transform Lives
                </span>
                <br />
                <span className="text-gray-900 dark:text-white">
                  One Child at a Time
                </span>
              </h1>

              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl">
                Join thousands of donors making a real difference. Every contribution brings hope, education, and a brighter future to children in need.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/dashboard/donate"
                  className="group relative px-8 py-4 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-bold text-lg rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Heart className="w-6 h-6 group-hover:scale-110 transition-transform" fill="currentColor" />
                    Start Donating
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>

                <Link
                  to="/children"
                  className="group px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold text-lg rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <span className="flex items-center justify-center gap-2">
                    Meet Children
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8">
                {[
                  { value: '500+', label: 'Donors', icon: Users, color: 'from-green-500 to-emerald-600' },
                  { value: '150+', label: 'Children', icon: Baby, color: 'from-pink-500 to-rose-600' },
                  { value: '$84K', label: 'Raised', icon: DollarSign, color: 'from-yellow-500 to-orange-600' }
                ].map((stat, index) => (
                  <div key={index} className="text-center animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${stat.color} mb-2`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Image Grid */}
            <div className="relative animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="relative h-64 rounded-3xl overflow-hidden group">
                    <img 
                      src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400&h=400&fit=crop" 
                      alt="Happy child"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                  <div className="relative h-48 rounded-3xl overflow-hidden group">
                    <img 
                      src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=400&fit=crop" 
                      alt="Smiling child"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="relative h-48 rounded-3xl overflow-hidden group">
                    <img 
                      src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop" 
                      alt="Child learning"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                  <div className="relative h-64 rounded-3xl overflow-hidden group">
                    <img 
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop" 
                      alt="Happy children"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                </div>
              </div>

              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl border border-gray-100 dark:border-gray-700 max-w-xs animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">+32%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Growth This Month</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Impact Stats Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
              Our <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">Impact</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">Real numbers, real change, real lives transformed</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                icon: Baby, 
                value: stats?.data?.overview?.active_children || '150+',
                label: 'Children Helped',
                color: 'from-pink-500 to-rose-600',
                bgColor: 'bg-pink-50 dark:bg-pink-900/20'
              },
              { 
                icon: Users, 
                value: stats?.data?.overview?.active_donors || '500+',
                label: 'Active Donors',
                color: 'from-green-500 to-emerald-600',
                bgColor: 'bg-green-50 dark:bg-green-900/20'
              },
              { 
                icon: DollarSign, 
                value: `${(stats?.data?.overview?.total_donations || 50000).toLocaleString()}`,
                label: 'Total Donations',
                color: 'from-yellow-500 to-orange-600',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
              },
              { 
                icon: Heart, 
                value: stats?.data?.overview?.donation_count || '1200+',
                label: 'Acts of Kindness',
                color: 'from-purple-500 to-pink-600',
                bgColor: 'bg-purple-50 dark:bg-purple-900/20'
              }
            ].map((stat, index) => (
              <div 
                key={index}
                className={`group relative p-8 rounded-3xl ${stat.bgColor} border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${stat.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>

                <div className={`text-4xl font-black mb-2 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                  {stat.value}
                </div>

                <div className="text-gray-700 dark:text-gray-300 font-semibold">
                  {stat.label}
                </div>

                <div className="flex items-center gap-1 mt-3 text-green-600 dark:text-green-400 text-sm font-bold">
                  <TrendingUp className="w-4 h-4" />
                  <span>+12% this month</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Children - New Card Design */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20 mb-6">
              <Smile className="w-5 h-5 text-pink-500" />
              <span className="text-sm font-bold text-pink-600 dark:text-pink-400">Meet Our Children</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
              Every Child Deserves <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">Love & Care</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Your support can change their lives forever. Sponsor a child today.
            </p>
          </div>

          {!backendUnavailable && childrenData?.data?.children && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {childrenData.data.children.map((child, index) => (
                <div 
                  key={child.id} 
                  className="group relative bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border-2 border-gray-100 dark:border-gray-700 hover:border-pink-500 dark:hover:border-pink-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Image */}
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={child.profile_photo || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=400&fit=crop'}
                      alt={child.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                    
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      <span className="px-4 py-2 rounded-full text-xs font-bold bg-green-500 text-white backdrop-blur-sm">
                        Available
                      </span>
                    </div>

                    {/* Favorite */}
                    <button className="absolute top-4 left-4 p-3 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all">
                      <Heart className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {child.name}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400 mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {child.age} years
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Ethiopia
                      </span>
                    </div>
                    
                    <p className="text-gray-700 dark:text-gray-300 mb-6 line-clamp-2">
                      {child.background_story}
                    </p>
                    
                    <Link
                      to={`/children/${child.id}`}
                      className="block w-full py-3 text-center bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:from-purple-600 hover:to-pink-500 transition-all duration-300 hover:shadow-lg"
                    >
                      Sponsor Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/children"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-lg rounded-2xl hover:from-purple-600 hover:to-pink-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              View All Children
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
              How It <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Works</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">Simple steps to make a difference</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                step: '01', 
                icon: Target, 
                title: 'Choose a Child', 
                description: 'Browse through profiles and find a child you want to support',
                color: 'from-blue-500 to-cyan-600'
              },
              { 
                step: '02', 
                icon: HeartHandshake, 
                title: 'Make a Donation', 
                description: 'Contribute any amount to help provide education, food, and care',
                color: 'from-purple-500 to-pink-600'
              },
              { 
                step: '03', 
                icon: Star, 
                title: 'See the Impact', 
                description: 'Receive updates and see how your support is changing lives',
                color: 'from-yellow-500 to-orange-600'
              }
            ].map((item, index) => (
              <div 
                key={index}
                className="relative p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-3xl border-2 border-gray-100 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="absolute -top-6 left-8">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white font-black text-xl shadow-lg`}>
                    {item.step}
                  </div>
                </div>

                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${item.color} mb-6 mt-4`}>
                  <item.icon className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {item.title}
                </h3>

                <p className="text-gray-600 dark:text-gray-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-600"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8">
            <Gift className="w-5 h-5 text-white" />
            <span className="text-sm font-bold text-white">Join Our Mission</span>
          </div>

          <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
            Ready to Make a Difference?
          </h2>
          
          <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
            Your support can change a child's life forever. Join hundreds of donors making an impact today.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="group px-8 py-4 bg-white text-purple-600 font-bold text-lg rounded-2xl hover:bg-gray-100 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <span className="flex items-center justify-center gap-2">
                <Heart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Start Donating Now
              </span>
            </Link>
            
            <Link
              to="/about"
              className="group px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white font-bold text-lg rounded-2xl hover:bg-white/20 transition-all duration-300 hover:scale-105"
            >
              <span className="flex items-center justify-center gap-2">
                Learn More
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-2xl mx-auto">
            {[
              { icon: Shield, label: 'Secure Donations' },
              { icon: Award, label: 'Verified Charity' },
              { icon: Users, label: 'Trusted by 500+' }
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-2">
                <item.icon className="w-8 h-8 text-white/80" />
                <span className="text-sm text-white/80 font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
