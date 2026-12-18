import { Link } from "react-router-dom";
import Button from "../components/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-7xl flex-1 items-center px-4 py-16 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-semibold text-royal">404</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-navy">Page not found</h1>
        <Link to="/" className="mt-6 inline-flex">
          <Button>Go to home</Button>
        </Link>
      </div>
    </main>
  );
}
