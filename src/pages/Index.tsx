import { MadeWithDyad } from "@/components/made-with-dyad";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-5xl font-extrabold mb-6 leading-tight">Welcome to SofiIA</h1>
        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
          Your intelligent platform for referrals, analytics, and financial management.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link to="/register">Register</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-gray-800">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="bg-green-600 hover:bg-green-700 text-white">
            <Link to="/admin">Admin Panel</Link>
          </Button>
        </div>
      </div>
      <div className="absolute bottom-4">
        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Index;