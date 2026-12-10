import React from "react";
import { Link } from "react-router-dom";

export const HomePage: React.FC = () => {
  return (
    <main className="flex-grow">
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Welcome to Collab Notes</h1>
          <p className="text-xl mb-8 text-blue-100">
            Collaborate in real-time, just like Google Docs
          </p>
          <Link
            to="/documents"
            className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Start Writing
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-16 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              🔄 Real-time Collaboration
            </h3>
            <p className="text-gray-600">
              Work with others simultaneously and see changes instantly
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              ☁️ Cloud Storage
            </h3>
            <p className="text-gray-600">
              Your documents are always saved and accessible anywhere
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              🔒 Secure & Private
            </h3>
            <p className="text-gray-600">
              Your data is encrypted and protected
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
