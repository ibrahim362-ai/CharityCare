import { Link } from 'react-router-dom';
import { Heart, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-6">
            <Heart className="w-10 h-10 text-primary-600" fill="currentColor" />
            <span className="text-3xl font-bold text-gray-900">CharityCare</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Registration Closed</h2>
        </div>

        <div className="card">
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
              <AlertCircle className="w-8 h-8 text-yellow-600" />
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Self-Registration is Currently Disabled
            </h3>
            
            <p className="text-gray-600 mb-6">
              Public registration is not available at this time. If you need an account, 
              please contact the system administrator.
            </p>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-700">
                <strong>For account access:</strong><br />
                Please contact the administrator at<br />
                <a href="mailto:admin@charitycare.org" className="text-primary-600 hover:text-primary-700">
                  admin@charitycare.org
                </a>
              </p>
            </div>

            <div className="space-y-3">
              <Link to="/login" className="btn btn-primary w-full">
                Go to Login
              </Link>
              
              <Link to="/" className="btn bg-gray-100 text-gray-700 hover:bg-gray-200 w-full">
                Back to Home
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
