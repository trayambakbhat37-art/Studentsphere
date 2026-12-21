import { ErrorState } from "../components/states";
import { ButtonLink } from "../components/ui";

export const NotFound = () => <div className="py-16"><h1 className="mb-4 text-3xl">Page not found</h1><ButtonLink to="/">Back to the front page</ButtonLink></div>;
export const RouteError = () => <div className="p-8"><ErrorState message="This page couldn’t load." onRetry={() => location.reload()} /></div>;
