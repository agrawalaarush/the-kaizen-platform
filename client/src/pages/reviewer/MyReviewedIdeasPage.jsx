import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getReviewedIdeas } from "../../services/ideaService";
import LoadError from "../../components/LoadError";
import Loading from "../../components/Loading";
import ReviewedIdeaCard from "../../components/reviewer/ReviewedIdeaCard";

export default function MyReviewedIdeasPage() {
  const [ideas, setIdeas] = useState([]);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");
  const visibleIdeas = status
    ? ideas.filter((idea) =>
        // Approved ideas keep counting once work starts on them.
        status === "Approved"
          ? idea.status !== "Rejected"
          : idea.status === status
      )
    : ideas;

  const navigate = useNavigate();

  useEffect(() => {
    loadIdeas();
  }, []);

  const loadIdeas = async () => {
    try {
      const token =
        localStorage.getItem("token");

      const response =
        await getReviewedIdeas(token);

      setIdeas(response.ideas || []);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenIdea = (idea) => {
    navigate(`/ideas/${idea._id}`);
  };

  if (loading) return <Loading />;
  if (failed) return <LoadError />;

  return (
    <div>

      <div className="mb-8">

        <h1 className="text-3xl font-bold text-gray-900">
          {status ? `Ideas You ${status}` : "My Reviewed Ideas"}
        </h1>

        <p className="text-gray-500 mt-2">
          Ideas you have reviewed and their outcomes.
        </p>

      </div>

      {visibleIdeas.length === 0 ? (

        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center shadow-sm">

          <h2 className="text-lg font-semibold text-gray-800">
            No Reviewed Ideas
          </h2>

          <p className="text-gray-500 mt-2">
            Your reviewed ideas will appear here.
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {visibleIdeas.map((idea) => (

            <ReviewedIdeaCard
              key={idea._id}
              idea={idea}
              onOpen={handleOpenIdea}
            />

          ))}

        </div>

      )}

    </div>
  );
}