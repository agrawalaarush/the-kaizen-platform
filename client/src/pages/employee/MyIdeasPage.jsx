import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PlusCircle } from "lucide-react";

import { getMyIdeas } from "../../services/ideaService";
import LoadError from "../../components/LoadError";
import Loading from "../../components/Loading";
import IdeaCard from "../../components/IdeaCard";

function MyIdeasPage() {
  const [ideas, setIdeas] = useState([]);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");
  const visibleIdeas = status
    ? ideas.filter((idea) => idea.status === status)
    : ideas;

  const navigate = useNavigate();

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        const token =
          localStorage.getItem("token");

        const response =
          await getMyIdeas(token);

        setIdeas(response.ideas || []);
      } catch (error) {
        console.error(error);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };

    fetchIdeas();
  }, []);

  if (loading) return <Loading />;
  if (failed) return <LoadError />;

  return (
    <div>

      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {status ? `My ${status} Ideas` : "My Ideas"}
      </h1>

      {ideas.length === 0 ? (

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 flex flex-col items-center text-center">

          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6">

            <PlusCircle
              size={34}
              className="text-blue-600"
            />

          </div>

          <h2 className="text-2xl font-semibold text-gray-900">
            You haven't submitted any ideas yet
          </h2>

          <p className="text-gray-500 mt-3 max-w-md">
            Share your first idea to help improve
            processes, products or services across
            the organisation.
          </p>

          <button
            onClick={() =>
              navigate("/submit-idea")
            }
            className="mt-8 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <PlusCircle size={18} />

            Submit Your First Idea

          </button>

        </div>

      ) : (

        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6">
          {visibleIdeas.length === 0 && (
            <p className="text-gray-500">
              None of your ideas have this status yet.
            </p>
          )}

          {visibleIdeas.map((idea) => (

            <IdeaCard
              key={idea._id}
              title={idea.title}
              department={idea.department}
              status={idea.status}
              likes={0}
              comments={0}
              onClick={() =>
                navigate(`/ideas/${idea._id}`)
              }
            />

          ))}

        </div>

      )}

    </div>
  );
}

export default MyIdeasPage;