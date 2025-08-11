'use client';

export default function SimpleSphere() {
  return (
    <div className="w-full h-screen bg-black flex items-center justify-center">
      <div className="relative">
        <div className="w-64 h-64 rounded-full bg-gradient-to-br from-blue-900 via-purple-800 to-cyan-600 animate-pulse shadow-2xl shadow-blue-500/50">
          <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-transparent via-blue-400/20 to-cyan-300/30 animate-spin" style={{animationDuration: '8s'}}></div>
          <div className="absolute inset-8 rounded-full bg-gradient-to-bl from-purple-500/30 via-transparent to-green-400/20 animate-spin" style={{animationDuration: '12s', animationDirection: 'reverse'}}></div>
        </div>
      </div>
    </div>
  );
}