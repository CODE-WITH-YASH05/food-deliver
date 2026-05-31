import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <main className="pt-28 pb-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <span className="material-symbols-outlined text-6xl text-white/20 mb-4">
          error
        </span>
        <h1 className="text-6xl font-headline font-bold gradient-text mb-4">
          404
        </h1>
        <h2 className="text-2xl font-headline font-bold mb-2">
          Page Not Found
        </h2>
        <p className="text-white/60 mb-8">
          The page you're looking for doesn't exist
        </p>
        <Link to="/">
          <button className="bg-primary-container text-white px-8 py-3 rounded-full font-bold glow-button">
            Back to Home
          </button>
        </Link>
      </div>
    </main>
  );
};

export default NotFoundPage;
