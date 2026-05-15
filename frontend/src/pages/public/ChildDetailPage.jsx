import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Heart, Calendar, MapPin } from 'lucide-react';
import { childrenService } from '../../services/childrenService';

export default function ChildDetailPage() {
  const { id } = useParams();
  const { data, isLoading } = useQuery(['child', id], () => childrenService.getById(id));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const child = data?.data?.child;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <img
              src={child?.profile_photo || '/placeholder-child.jpg'}
              alt={child?.name}
              className="w-full rounded-lg shadow-lg"
            />
          </div>

          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{child?.name}</h1>
            
            <div className="flex items-center space-x-4 text-gray-600 mb-6">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                <span>Age: {child?.age}</span>
              </div>
              <div className="flex items-center">
                <span className="capitalize">{child?.gender}</span>
              </div>
            </div>

            <span className={`badge ${child?.status === 'active' ? 'badge-success' : 'badge-info'} text-sm`}>
              {child?.status}
            </span>

            <div className="card mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Background Story</h2>
              <p className="text-gray-700 leading-relaxed">{child?.background_story}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">Health Status</h3>
                <p className="text-gray-600">{child?.health_status || 'Good'}</p>
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">Education</h3>
                <p className="text-gray-600">{child?.education_status || 'In School'}</p>
              </div>
            </div>

            {child?.special_needs && (
              <div className="card mt-4">
                <h3 className="font-semibold text-gray-900 mb-2">Special Needs</h3>
                <p className="text-gray-600">{child.special_needs}</p>
              </div>
            )}

            <Link
              to="/dashboard/donate"
              state={{ childId: child?.id }}
              className="btn btn-primary w-full mt-6 flex items-center justify-center"
            >
              <Heart className="w-5 h-5 mr-2" fill="currentColor" />
              Sponsor {child?.name}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
