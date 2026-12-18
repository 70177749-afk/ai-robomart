import { Link } from 'react-router-dom';
import {
  Users,
  Cpu,
  Eye,
  Sparkles,
  Heart,
  GitCompare,
  Flame,
} from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { formatPKR, truncate } from '../utils/format';

export default function ProjectCard({ project }) {
  const { toggleFavoriteProject, isFavoriteProject } = useWishlist();
  const { toggleCompareProject, isProjectInCompare } = useCompare();

  const difficultyColor = {
    Beginner: 'bg-[#071C24]/90 text-[#00BFA6] border-[#00BFA6]/50',
    Intermediate: 'bg-[#071C24]/90 text-[#00E5F0] border-[#00E5F0]/50',
    Advanced: 'bg-[#0A3039]/90 text-[#F4FFFF] border-[#00E5F0]/60',
  }[project.difficulty_level] || 'bg-[#071C24] text-[#A5BEC3] border-[#0A3039]';

  const components = Array.isArray(project.components_used)
    ? project.components_used
    : [];
  const categories = Array.isArray(project.categories) ? project.categories : [];
  const favorited = isFavoriteProject(project.id);
  const compared = isProjectInCompare(project.id);
  const summaryText = project.short_description || project.description;

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group">
      <div className="relative h-48 bg-[#061116] border-b border-[#00E5F0]/15 overflow-hidden">
        <Link to={`/student-projects/${project.id}`} className="block w-full h-full">
          <ImageWithFallback
            src={project.image_url}
            alt={project.title}
            fallbackLabel="Robotics Project"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pr-20 pointer-events-none">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur ${difficultyColor}`}>
            {project.difficulty_level}
          </span>
          {project.estimated_budget_pkr > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#061116]/90 text-[#00E5F0] border border-[#00E5F0]/40 backdrop-blur">
              {formatPKR(project.estimated_budget_pkr)}
            </span>
          )}
        </div>

        {/* Quick Actions: Favourite & Compare */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavoriteProject(project)}
            title={favorited ? 'Remove from Favourites' : 'Add to Favourites'}
            aria-label={favorited ? 'Remove from Favourites' : 'Add to Favourites'}
            className={`p-2 rounded-xl border backdrop-blur transition ${
              favorited
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-300'
                : 'bg-[#061116]/85 border-[#0A3039] text-[#A5BEC3] hover:text-rose-300 hover:border-rose-400/50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompareProject(project)}
            title={compared ? 'Remove from Project Comparison' : 'Add to Compare'}
            aria-label={compared ? 'Remove from Project Comparison' : 'Add to Compare'}
            className={`p-2 rounded-xl border backdrop-blur transition ${
              compared
                ? 'bg-[#0A3039] border-[#00E5F0] text-[#00E5F0]'
                : 'bg-[#061116]/85 border-[#0A3039] text-[#A5BEC3] hover:text-[#00E5F0] hover:border-[#00E5F0]/50'
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </button>
        </div>

        {project.popularity_score >= 90 && (
          <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-[#061116]/90 border border-[#00BFA6]/45 text-[#00E5F0] text-[10px] font-mono flex items-center gap-1 backdrop-blur pointer-events-none">
            <Flame className="w-3 h-3 text-[#00BFA6]" />
            Popular ({project.popularity_score}%)
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {categories.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wide bg-[#061116]/80 border border-[#00E5F0]/25 text-[#00E5F0]"
              >
                {cat}
              </span>
            ))}
            {categories.length > 2 && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-[#061116] text-[#A5BEC3]">
                +{categories.length - 2}
              </span>
            )}
          </div>
        )}

        <Link
          to={`/student-projects/${project.id}`}
          className="font-display font-semibold text-lg text-[#F4FFFF] hover:text-[#00E5F0] transition mb-1.5"
        >
          {project.title}
        </Link>

        <p className="text-sm text-[#A5BEC3] mb-3 flex-1">
          {truncate(summaryText, 115)}
        </p>

        {project.ai_technology && (
          <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-[#061116]/75 border border-[#00BFA6]/30 text-[11px] text-[#F4FFFF]/90 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00E5F0] shrink-0" />
            <span className="truncate">{project.ai_technology}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-4">
          {components.slice(0, 3).map((comp, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md text-[11px] bg-[#061116]/80 border border-[#0A3039] text-[#A5BEC3] flex items-center gap-1 max-w-[160px]"
            >
              <Cpu className="w-3 h-3 text-[#00BFA6] shrink-0" />
              <span className="truncate">{comp}</span>
            </span>
          ))}
          {components.length > 3 && (
            <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#061116] text-[#A5BEC3]">
              +{components.length - 3} more
            </span>
          )}
        </div>

        <div className="pt-3 border-t border-[#0A3039] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#A5BEC3] truncate">
            <Users className="w-4 h-4 text-[#00BFA6] shrink-0" />
            <span className="truncate">{project.team_name}</span>
          </div>

          <Link
            to={`/student-projects/${project.id}`}
            className="px-3.5 py-1.5 rounded-xl cyber-btn-outline text-xs font-semibold flex items-center gap-1.5 shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-[#00E5F0]" />
            View Blueprint
          </Link>
        </div>
      </div>
    </div>
  );
}
