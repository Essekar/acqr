import { Button } from './ui/button';

export function Navbar() {
  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600"></div>
            <span className="text-white">acqr.ai</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Solution
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Roadmap
            </a>
          </div>
        </div>
        <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0">
          Get Early Access
        </Button>
      </div>
    </nav>
  );
}
